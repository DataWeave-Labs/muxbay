import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const MESSAGES_DIR = path.resolve(process.cwd(), 'messages');

const flattenEntries = (obj: Record<string, unknown>, prefix = ''): Array<[string, string]> => {
  const result: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      result.push(...flattenEntries(value as Record<string, unknown>, nextKey));
    } else {
      result.push([nextKey, String(value)]);
    }
  }
  return result;
};

const extractPlaceholders = (text: string): string[] =>
  [...text.matchAll(/\{([a-zA-Z0-9_]+)[,}]/g)].map((m) => m[1]).sort();

describe('i18n message parity', () => {
  const locales = fs.readdirSync(MESSAGES_DIR).filter((entry) =>
    fs.statSync(path.join(MESSAGES_DIR, entry)).isDirectory(),
  ).sort();
  const enFiles = fs.readdirSync(path.join(MESSAGES_DIR, 'en')).filter((f) => f.endsWith('.json')).sort();

  it('has identical JSON files, keys, and placeholder variables across all locales', () => {
    expect(locales).toContain('en');

    for (const locale of locales) {
      const localeFiles = fs.readdirSync(path.join(MESSAGES_DIR, locale)).filter((f) => f.endsWith('.json')).sort();
      expect(localeFiles, `locale ${locale} file list`).toEqual(enFiles);

      for (const file of enFiles) {
        const enJson = JSON.parse(fs.readFileSync(path.join(MESSAGES_DIR, 'en', file), 'utf8')) as Record<string, unknown>;
        const locJson = JSON.parse(fs.readFileSync(path.join(MESSAGES_DIR, locale, file), 'utf8')) as Record<string, unknown>;

        const enEntries = new Map(flattenEntries(enJson));
        const locEntries = new Map(flattenEntries(locJson));

        expect([...locEntries.keys()].sort(), `${locale}/${file} keys`).toEqual([...enEntries.keys()].sort());

        for (const [key, enVal] of enEntries) {
          const locVal = locEntries.get(key)!;
          expect(locVal.trim().length, `${locale}/${file}:${key} non-empty`).toBeGreaterThan(0);
          expect(extractPlaceholders(locVal), `${locale}/${file}:${key} placeholders`).toEqual(extractPlaceholders(enVal));
        }
      }
    }
  });

  it('uses muxbay (not purplemux) in terminal.json codexConfigParseFailed', () => {
    for (const locale of locales) {
      const terminalJson = JSON.parse(
        fs.readFileSync(path.join(MESSAGES_DIR, locale, 'terminal.json'), 'utf8'),
      ) as Record<string, string>;
      expect(terminalJson.codexConfigParseFailed, `${locale}/terminal.json`).toBeTruthy();
      expect(terminalJson.codexConfigParseFailed.toLowerCase(), `${locale}/terminal.json`).not.toContain('purplemux');
    }
  });
});
