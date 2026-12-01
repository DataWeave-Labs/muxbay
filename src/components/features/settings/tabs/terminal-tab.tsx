import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import useTerminalTheme from '@/hooks/use-terminal-theme';
import useConfigStore from '@/hooks/use-config-store';
import { TERMINAL_THEMES, type ITerminalThemeColors } from '@/lib/terminal-themes';

const previewColors = (colors: ITerminalThemeColors) => [
  colors.red, colors.green, colors.yellow, colors.blue,
  colors.magenta, colors.cyan, colors.white,
];

const ThemeGrid = ({
  list,
  selectedId,
  onSelect,
}: {
  list: typeof TERMINAL_THEMES;
  selectedId: string;
  onSelect: (id: string) => void;
}) => (
  <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
    {list.map((t) => (
      <button
        key={t.id}
        type="button"
        aria-pressed={selectedId === t.id}
        onClick={() => onSelect(t.id)}
        className={cn(
          'flex flex-col gap-2 rounded-lg border p-3 text-left transition-colors',
          selectedId === t.id
            ? 'border-primary bg-accent'
            : 'border-border hover:border-muted-foreground/50',
        )}
      >
        <span className="text-xs font-medium">{t.name}</span>
        <div
          className="flex h-5 items-center gap-1 rounded px-2"
          style={{ backgroundColor: t.colors.background }}
        >
          {previewColors(t.colors).map((color, i) => (
            <div
              key={i}
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </button>
    ))}
  </div>
);

const KEY_BAR_MODES = ['auto', 'always', 'never'] as const;

const TerminalTab = () => {
  const t = useTranslations('settings.terminal');
  const tc = useTranslations('common');
  const { mode, themeIds, setTerminalTheme, themes } = useTerminalTheme();
  const keyBarMode = useConfigStore((s) => s.terminalKeyBar);
  const setKeyBarMode = useConfigStore((s) => s.setTerminalKeyBar);

  const darkThemes = themes.filter((th) => th.variant === 'dark');
  const lightThemes = themes.filter((th) => th.variant === 'light');

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium">{t('theme')}</p>
          <p className="text-sm text-muted-foreground">{t('themeDescription')}</p>
        </div>
        <Tabs defaultValue={mode}>
          <TabsList>
            <TabsTrigger value="dark">{tc('dark')}</TabsTrigger>
            <TabsTrigger value="light">{tc('light')}</TabsTrigger>
          </TabsList>
          <TabsContent value="dark" className="mt-3">
            <ThemeGrid list={darkThemes} selectedId={themeIds.dark} onSelect={(id) => setTerminalTheme('dark', id)} />
          </TabsContent>
          <TabsContent value="light" className="mt-3">
            <ThemeGrid list={lightThemes} selectedId={themeIds.light} onSelect={(id) => setTerminalTheme('light', id)} />
          </TabsContent>
        </Tabs>
      </div>

      <div className="flex flex-col gap-3 border-t pt-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('keyBar')}</p>
          <p className="text-sm text-muted-foreground">{t('keyBarDescription')}</p>
        </div>
        <ButtonGroup>
          {KEY_BAR_MODES.map((m) => (
            <Button key={m} variant={keyBarMode === m ? 'default' : 'outline'} size="sm" onClick={() => setKeyBarMode(m)}>
              {t(`keyBarOptions.${m}`)}
            </Button>
          ))}
        </ButtonGroup>
      </div>
    </div>
  );
};

export default TerminalTab;
