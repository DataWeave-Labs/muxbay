import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockHome = vi.hoisted(() => ({ value: '' }));

vi.mock('os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('os')>();
  return {
    ...actual,
    default: { ...actual, homedir: () => mockHome.value },
    homedir: () => mockHome.value,
  };
});

describe('local-file & local-file-render', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;
  let tmpRoot = '';
  let tmpReal = '';

  beforeEach(async () => {
    vi.resetModules();
    process.env.NEXTAUTH_SECRET = 'test-local-file-secret-32-bytes-minimum!!';
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-local-file-test-'));
    tmpReal = await fs.realpath(tmpRoot);
    mockHome.value = path.join(tmpReal, 'home');
    await fs.mkdir(mockHome.value, { recursive: true });
  });

  afterEach(async () => {
    process.env.NEXTAUTH_SECRET = origSecret;
    if (tmpRoot) {
      await fs.rm(tmpRoot, { recursive: true, force: true });
      tmpRoot = '';
      tmpReal = '';
    }
  });

  it('signs, verifies, and rejects tampered or expired local file tokens', async () => {
    const { signLocalFileToken, verifyLocalFileToken } = await import('@/lib/local-file');

    const token = signLocalFileToken('/tmp/work', 3600, '0123456789abcdef0123456789abcdef');
    const verified = verifyLocalFileToken(token);
    expect(verified?.allowedDir).toBe('/tmp/work');
    expect(verified?.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
    expect(verified?.nonce).toBe('0123456789abcdef0123456789abcdef');

    const tampered = `${token.slice(0, -3)}xxx`;
    expect(verifyLocalFileToken(tampered)).toBeNull();
    expect(verifyLocalFileToken('not-a-valid-token')).toBeNull();

    const badNonce = signLocalFileToken('/tmp/work', 3600, 'not-hex!');
    expect(verifyLocalFileToken(badNonce)).toBeNull();

    const expired = signLocalFileToken('/tmp/work', -10);
    expect(verifyLocalFileToken(expired)).toBeNull();
  });

  it('prevents directory prefix collisions in isPathInsideDir', async () => {
    const { isPathInsideDir } = await import('@/lib/local-file');

    expect(isPathInsideDir('/tmp/app', '/tmp/app')).toBe(true);
    expect(isPathInsideDir('/tmp/app/index.html', '/tmp/app')).toBe(true);
    expect(isPathInsideDir('/tmp/app-secret/key.txt', '/tmp/app')).toBe(false);
    expect(isPathInsideDir('/etc/passwd', '/tmp/app')).toBe(false);
    expect(isPathInsideDir('/tmp/anything', '/')).toBe(true);
  });

  it('resolves HTML files, Markdown files, directories, ~ paths, and returns 404 for missing targets', async () => {
    const htmlPath = path.join(tmpReal, 'report.html');
    const mdPath = path.join(tmpReal, 'walkthrough.md');
    const subDir = path.join(tmpReal, 'site dir');
    const homeFile = path.join(mockHome.value, 'notes.md');

    await fs.writeFile(htmlPath, '<h1>Hello</h1>', 'utf8');
    await fs.writeFile(mdPath, '# Walkthrough', 'utf8');
    await fs.mkdir(subDir, { recursive: true });
    await fs.writeFile(homeFile, '# Home Note', 'utf8');

    const { resolveRequestedLocalPath, verifyLocalFileToken, getLocalFileMime, isMarkdownFile } =
      await import('@/lib/local-file');

    const htmlRes = await resolveRequestedLocalPath(htmlPath);
    expect(htmlRes.ok).toBe(true);
    if (htmlRes.ok) {
      expect(htmlRes.isDirectory).toBe(false);
      expect(htmlRes.basename).toBe('report.html');
      expect(htmlRes.displayUrl).toContain('report.html');
      expect(htmlRes.markdownNonce).toMatch(/^[a-f0-9]{32}$/);
      const token = htmlRes.proxyUrl.split('/')[4]!;
      const verified = verifyLocalFileToken(token);
      expect(verified?.allowedDir).toBe(tmpReal);
      expect(verified?.nonce).toBe(htmlRes.markdownNonce);
    }

    const mdRes = await resolveRequestedLocalPath(`file://${mdPath}#section`);
    expect(mdRes.ok).toBe(true);
    if (mdRes.ok) {
      expect(mdRes.proxyUrl).toContain('#section');
      expect(mdRes.displayUrl).toContain('#section');
    }

    const dirRes = await resolveRequestedLocalPath(subDir);
    expect(dirRes.ok).toBe(true);
    if (dirRes.ok) {
      expect(dirRes.isDirectory).toBe(true);
      expect(dirRes.proxyUrl.endsWith('/')).toBe(true);
      expect(dirRes.proxyUrl).toContain('site%20dir');
      const token = dirRes.proxyUrl.split('/')[4]!;
      expect(verifyLocalFileToken(token)?.allowedDir).toBe(subDir);
    }

    const homeRes = await resolveRequestedLocalPath('~/notes.md');
    expect(homeRes.ok).toBe(true);
    if (homeRes.ok) {
      expect(homeRes.realPath).toBe(homeFile);
    }

    const missingRes = await resolveRequestedLocalPath(path.join(tmpReal, 'does-not-exist.html'));
    expect(missingRes.ok).toBe(false);
    if (!missingRes.ok) {
      expect(missingRes.status).toBe(404);
      expect(missingRes.code).toBe('not-found');
    }

    expect(getLocalFileMime(htmlPath)).toBe('text/html; charset=utf-8');
    expect(getLocalFileMime('chart.svg')).toBe('image/svg+xml');
    expect(getLocalFileMime('doc.pdf')).toBe('application/pdf');
    expect(getLocalFileMime('unknown.bin')).toBe('application/octet-stream');
    expect(isMarkdownFile(mdPath)).toBe(true);
    expect(isMarkdownFile(htmlPath)).toBe(false);
  });

  it('renders Markdown with GFM, escapes raw HTML, rewrites in-dir assets, and marks out-of-dir links', async () => {
    const allowedDir = path.join(tmpReal, 'artifacts');
    const outsideFile = path.join(tmpReal, 'outside.md');
    const insideImg = path.join(allowedDir, 'img.png');
    await fs.mkdir(allowedDir, { recursive: true });
    await fs.writeFile(outsideFile, '# Outside', 'utf8');
    await fs.writeFile(insideImg, 'png', 'utf8');

    const { renderMarkdownDocumentHtml } = await import('@/lib/local-file-render');

    const md = [
      '# Title',
      '',
      '- [x] GFM task',
      '',
      `<script>alert('xss')</script>`,
      '',
      `![local screenshot](file://${insideImg})`,
      `[sibling](./next.md#top)`,
      `[external-doc](file://${outsideFile})`,
    ].join('\n');

    const html = await renderMarkdownDocumentHtml({
      markdown: md,
      filePath: path.join(allowedDir, 'walkthrough.md'),
      allowedDir,
      token: 'tok.sig',
      rawUrl: '/api/local-file/t/tok.sig/tmp/walkthrough.md?raw=1',
      postMessageNonce: 'abcdef0123456789abcdef0123456789',
    });

    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('type="checkbox"');
    expect(html).not.toContain("<script>alert('xss')</script>");
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain(`/api/local-file/t/tok.sig/${insideImg.split(path.sep).filter(Boolean).map(encodeURIComponent).join('/')}`);
    expect(html).toContain('href="./next.md#top"');
    expect(html).toContain('data-muxbay-local="1"');
    expect(html).toContain('muxbay:open-local-file');
    expect(html).toContain('abcdef0123456789abcdef0123456789');
  });

  it('escapes HTML special characters in directory listings', async () => {
    const { renderDirectoryHtml } = await import('@/lib/local-file-render');

    const html = renderDirectoryHtml({
      dirPath: '/tmp/work/sub',
      allowedDir: '/tmp/work',
      token: 'tok.sig',
      entries: [
        { name: '<script>evil</script>.html', isDirectory: false, size: 128, mtimeMs: 0 },
        { name: 'assets', isDirectory: true, size: 0, mtimeMs: 0 },
      ],
    });

    expect(html).toContain('../');
    expect(html).not.toContain('<script>evil</script>');
    expect(html).toContain('&lt;script&gt;evil&lt;/script&gt;.html');
    expect(html).toContain('href="/api/local-file/t/tok.sig/tmp/work/sub/assets/"');
  });
});
