export type TUiThemePreset = 'bay' | 'cockpit' | 'obsidian' | 'emerald' | 'copper';

export const DEFAULT_UI_THEME_PRESET: TUiThemePreset = 'bay';

export interface IUiThemePresetSwatches {
  bg: string;
  sidebar: string;
  brand: string;
  accent: string;
}

export interface IUiThemePresetMeta {
  id: TUiThemePreset;
  light: IUiThemePresetSwatches;
  dark: IUiThemePresetSwatches;
}

export const UI_THEME_PRESETS: readonly IUiThemePresetMeta[] = [
  {
    id: 'bay',
    light: {
      bg: '#f8fbfd',
      sidebar: '#eff4f8',
      brand: '#0891b2',
      accent: '#e0f2fe',
    },
    dark: {
      bg: '#0c1420',
      sidebar: '#111b2a',
      brand: '#22d3ee',
      accent: '#163046',
    },
  },
  {
    id: 'cockpit',
    light: {
      bg: '#f8f9fd',
      sidebar: '#eff1f8',
      brand: '#4f46e5',
      accent: '#e0e7ff',
    },
    dark: {
      bg: '#0d101f',
      sidebar: '#13172b',
      brand: '#818cf8',
      accent: '#23284d',
    },
  },
  {
    id: 'obsidian',
    light: {
      bg: '#fafafa',
      sidebar: '#f2f2f3',
      brand: '#18181b',
      accent: '#e4e4e7',
    },
    dark: {
      bg: '#0d0e11',
      sidebar: '#14151a',
      brand: '#a1a1aa',
      accent: '#27272f',
    },
  },
  {
    id: 'emerald',
    light: {
      bg: '#f7fbf9',
      sidebar: '#ecf4f0',
      brand: '#059669',
      accent: '#d1fae5',
    },
    dark: {
      bg: '#0b1613',
      sidebar: '#10201c',
      brand: '#34d399',
      accent: '#15342b',
    },
  },
  {
    id: 'copper',
    light: {
      bg: '#fcfaf7',
      sidebar: '#f5efe8',
      brand: '#d97706',
      accent: '#fef3c7',
    },
    dark: {
      bg: '#14110e',
      sidebar: '#1c1713',
      brand: '#f59e0b',
      accent: '#332618',
    },
  },
] as const;

const VALID_PRESETS = new Set<string>(UI_THEME_PRESETS.map((p) => p.id));

export const isValidUiThemePreset = (value: unknown): value is TUiThemePreset =>
  typeof value === 'string' && VALID_PRESETS.has(value);
