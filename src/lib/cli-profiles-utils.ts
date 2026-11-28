import type { TPanelType } from '@/types/terminal';

export const CLI_PROFILE_BASE_PROVIDERS = ['claude', 'codex', 'agy', 'pi', 'omp', 'custom'] as const;
export type TCliProfileBaseProvider = (typeof CLI_PROFILE_BASE_PROVIDERS)[number];

export interface ICliProfile {
  id: string;
  name: string;
  baseProvider: TCliProfileBaseProvider;
  command: string;
  defaultPrompt?: string;
  defaultWorktree?: boolean;
  enabled: boolean;
}

export interface ICliProfilesFile {
  profiles: ICliProfile[];
}

export interface ICliProfileValidationErrors {
  name?: string;
  baseProvider?: string;
  command?: string;
}

export interface ICliProfilePreset {
  key: string;
  name: string;
  baseProvider: TCliProfileBaseProvider;
  command: string;
  defaultPrompt?: string;
  defaultWorktree?: boolean;
}

export const CLI_PROFILE_PRESETS: readonly ICliProfilePreset[] = [
  {
    key: 'claude-plan',
    name: 'Claude Plan',
    baseProvider: 'claude',
    command: '--permission-mode plan',
    defaultWorktree: false,
  },
  {
    key: 'gemini-fast',
    name: 'Gemini Fast (Worktree)',
    baseProvider: 'agy',
    command: '--effort low',
    defaultWorktree: true,
  },
  {
    key: 'codex-review',
    name: 'Codex Review',
    baseProvider: 'codex',
    command: '',
    defaultPrompt: 'Review uncommitted changes and summarize bugs, edge cases, and missing tests.',
    defaultWorktree: false,
  },
  {
    key: 'opencode',
    name: 'OpenCode',
    baseProvider: 'custom',
    command: 'opencode',
    defaultWorktree: false,
  },
  {
    key: 'aider',
    name: 'Aider (Worktree)',
    baseProvider: 'custom',
    command: 'aider',
    defaultWorktree: true,
  },
];

export const isCliProfileBaseProvider = (value: unknown): value is TCliProfileBaseProvider =>
  typeof value === 'string' && (CLI_PROFILE_BASE_PROVIDERS as readonly string[]).includes(value);

export const panelTypeForBaseProvider = (baseProvider: TCliProfileBaseProvider): TPanelType => {
  switch (baseProvider) {
    case 'claude': return 'claude-code';
    case 'codex': return 'codex-cli';
    case 'agy': return 'agy-cli';
    case 'pi': return 'pi-cli';
    case 'omp': return 'omp-cli';
    case 'custom':
    default: return 'terminal';
  }
};

export const validateCliProfileInput = (input: {
  name?: unknown;
  baseProvider?: unknown;
  command?: unknown;
}): ICliProfileValidationErrors => {
  const errors: ICliProfileValidationErrors = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) {
    errors.name = 'name-required';
  } else if (name.length > 60) {
    errors.name = 'name-too-long';
  }

  if (!isCliProfileBaseProvider(input.baseProvider)) {
    errors.baseProvider = 'provider-invalid';
  }

  const command = typeof input.command === 'string' ? input.command : '';
  if (typeof input.command !== 'string') {
    errors.command = 'command-invalid';
  } else if (/[\r\n]/.test(command)) {
    errors.command = 'command-newline';
  } else if (input.baseProvider === 'custom' && !command.trim()) {
    errors.command = 'command-required';
  }

  return errors;
};

export const resolveProfileLaunchCommand = (
  profile: Pick<ICliProfile, 'baseProvider' | 'command'>,
  baseCommand?: string,
): string => {
  const extra = profile.command.trim();
  if (profile.baseProvider === 'custom') return extra;
  const base = (baseCommand ?? '').trim();
  if (!base) return extra;
  return extra ? `${base} ${extra}` : base;
};

export const sanitizeCliProfiles = (raw: unknown): ICliProfile[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: ICliProfile[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    if (!id || seen.has(id)) continue;

    const errors = validateCliProfileInput({
      name: obj.name,
      baseProvider: obj.baseProvider,
      command: obj.command ?? '',
    });
    if (errors.name || errors.baseProvider || errors.command) continue;

    seen.add(id);
    const defaultPrompt = typeof obj.defaultPrompt === 'string' && obj.defaultPrompt.trim()
      ? obj.defaultPrompt
      : undefined;

    result.push({
      id,
      name: (obj.name as string).trim(),
      baseProvider: obj.baseProvider as TCliProfileBaseProvider,
      command: typeof obj.command === 'string' ? obj.command.trim() : '',
      ...(defaultPrompt ? { defaultPrompt } : {}),
      defaultWorktree: obj.defaultWorktree === true,
      enabled: obj.enabled !== false,
    });
  }

  return result;
};
