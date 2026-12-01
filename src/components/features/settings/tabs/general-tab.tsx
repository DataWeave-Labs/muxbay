import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { ChevronRight, Keyboard, Monitor, Moon, Sun } from 'lucide-react';
import packageJson from '../../../../../package.json';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useConfigStore from '@/hooks/use-config-store';
import useWorkspaceStore from '@/hooks/use-workspace-store';
import {
  LINE_HEIGHT_CUSTOM_MAX,
  LINE_HEIGHT_CUSTOM_MIN,
  LINE_HEIGHT_CUSTOM_STEP,
  clampCustomLineHeight,
} from '@/lib/terminal-line-height';

const saveAppTheme = (value: string) => {
  fetch('/api/config', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appTheme: value }),
  }).catch(() => {});
  if ((window as unknown as Record<string, unknown>).electronAPI) {
    (window as unknown as { electronAPI: { setNativeTheme: (t: string) => void } }).electronAPI.setNativeTheme(value);
  }
};

const LOCALES = [
  { id: 'en', label: 'English' },
  { id: 'ko', label: '한국어' },
  { id: 'ja', label: '日本語' },
  { id: 'zh-CN', label: '中文（简体）' },
  { id: 'zh-TW', label: '中文（繁體）' },
  { id: 'es', label: 'Español' },
  { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' },
  { id: 'pt-BR', label: 'Português (BR)' },
  { id: 'ru', label: 'Русский' },
  { id: 'tr', label: 'Türkçe' },
] as const;

const FONT_SIZES = [
  { id: 'normal', labelKey: 'fontSizeNormal' },
  { id: 'large', labelKey: 'fontSizeLarge' },
  { id: 'x-large', labelKey: 'fontSizeXLarge' },
] as const;

const LINE_HEIGHTS = [
  { id: 'tight', labelKey: 'lineSpacingTight' },
  { id: 'normal', labelKey: 'lineSpacingNormal' },
  { id: 'relaxed', labelKey: 'lineSpacingRelaxed' },
  { id: 'custom', labelKey: 'lineSpacingCustom' },
] as const;

const GeneralTab = () => {
  const t = useTranslations('settings.general');
  const tc = useTranslations('common');
  const { theme, setTheme } = useTheme();
  const locale = useConfigStore((s) => s.locale);
  const setLocale = useConfigStore((s) => s.setLocale);
  const fontSize = useConfigStore((s) => s.fontSize);
  const setFontSize = useConfigStore((s) => s.setFontSize);
  const lineHeight = useConfigStore((s) => s.lineHeight);
  const setLineHeight = useConfigStore((s) => s.setLineHeight);
  const lineHeightCustom = useConfigStore((s) => s.lineHeightCustom);
  const setLineHeightCustom = useConfigStore((s) => s.setLineHeightCustom);
  const setSettingsDialogOpen = useWorkspaceStore((s) => s.setSettingsDialogOpen);

  const [lineHeightDraft, setLineHeightDraft] = useState<string | null>(null);
  const lineHeightInput = lineHeightDraft ?? String(lineHeightCustom);

  const commitLineHeightCustom = () => {
    const parsed = Number(lineHeightDraft);
    setLineHeightDraft(null);
    if (!Number.isFinite(parsed)) return;
    const clamped = clampCustomLineHeight(Math.round(parsed * 100) / 100);
    if (clamped !== lineHeightCustom) setLineHeightCustom(clamped);
  };
  const setCheatSheetOpen = useWorkspaceStore((s) => s.setCheatSheetOpen);

  const handleThemeChange = (value: string) => {
    setTheme(value);
    saveAppTheme(value);
  };

  const handleOpenShortcuts = () => {
    setSettingsDialogOpen(false);
    setCheatSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('language')}</p>
          <p className="text-sm text-muted-foreground">{t('languageDescription')}</p>
        </div>
        <Select
          items={LOCALES.map((l) => ({ label: l.label, value: l.id }))}
          value={locale}
          onValueChange={(v) => v && setLocale(v)}
        >
          <SelectTrigger className="min-w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LOCALES.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('theme')}</p>
          <p className="text-sm text-muted-foreground">{t('themeDescription')}</p>
        </div>
        <ButtonGroup>
          <Button variant={theme === 'light' ? 'default' : 'outline'} size="sm" onClick={() => handleThemeChange('light')}>
            <Sun className="h-4 w-4" />
            {tc('light')}
          </Button>
          <Button variant={theme === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => handleThemeChange('dark')}>
            <Moon className="h-4 w-4" />
            {tc('dark')}
          </Button>
          <Button variant={theme === 'system' ? 'default' : 'outline'} size="sm" onClick={() => handleThemeChange('system')}>
            <Monitor className="h-4 w-4" />
            {tc('system')}
          </Button>
        </ButtonGroup>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('fontSize')}</p>
          <p className="text-sm text-muted-foreground">{t('fontSizeDescription')}</p>
        </div>
        <ButtonGroup>
          {FONT_SIZES.map((s) => (
            <Button key={s.id} variant={fontSize === s.id ? 'default' : 'outline'} size="sm" onClick={() => setFontSize(s.id)}>
              {t(s.labelKey)}
            </Button>
          ))}
        </ButtonGroup>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('lineSpacing')}</p>
          <p className="text-sm text-muted-foreground">{t('lineSpacingDescription')}</p>
        </div>
        <div className="flex items-center gap-2">
          {lineHeight === 'custom' && (
            <Input
              type="number"
              min={LINE_HEIGHT_CUSTOM_MIN}
              max={LINE_HEIGHT_CUSTOM_MAX}
              step={LINE_HEIGHT_CUSTOM_STEP}
              value={lineHeightInput}
              onChange={(e) => setLineHeightDraft(e.target.value)}
              onBlur={commitLineHeightCustom}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              }}
              className="h-8 w-20 text-sm"
              aria-label={t('lineSpacingCustom')}
            />
          )}
          <ButtonGroup>
            {LINE_HEIGHTS.map((s) => (
              <Button key={s.id} variant={lineHeight === s.id ? 'default' : 'outline'} size="sm" onClick={() => setLineHeight(s.id)}>
                {t(s.labelKey)}
              </Button>
            ))}
          </ButtonGroup>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('keyboardShortcuts')}</p>
          <p className="text-sm text-muted-foreground">{t('keyboardShortcutsDescription')}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleOpenShortcuts}>
          <Keyboard className="h-4 w-4" />
          {t('openShortcuts')}
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <a
        href="https://github.com/DataWeave-Labs/muxbay/releases"
        target="_blank"
        rel="noopener noreferrer"
        className="w-fit text-xs text-muted-foreground/50 hover:text-muted-foreground hover:underline"
      >
        {packageJson.version}({process.env.NEXT_PUBLIC_COMMIT_HASH})
      </a>
    </div>
  );
};

export default GeneralTab;
