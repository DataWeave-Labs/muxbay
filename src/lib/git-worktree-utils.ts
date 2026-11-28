export interface IWorktreeExistingPr {
  url: string;
  state: string;
  title: string;
}

export interface IParsedWorktreeEntry {
  path: string;
  head: string;
  branch: string | null;
}

export interface IGitRepoInfo {
  isGitRepo: boolean;
  repoRoot?: string;
  currentBranch?: string;
  defaultBaseBranch?: string;
  localBranches?: string[];
  remoteBranches?: string[];
  worktrees?: IParsedWorktreeEntry[];
}

export const isValidGitBranchName = (branch: string): boolean => {
  if (!branch || branch.length > 120) return false;
  if (/^[-./]/.test(branch) || /[/.]$/.test(branch) || branch.endsWith('.lock')) return false;
  if (/[\s\x00-\x1f\x7f~^:?*[\\]/.test(branch)) return false;
  if (branch.includes('..') || branch.includes('@{') || branch.includes('//')) return false;
  const parts = branch.split('/');
  return parts.every((part) => part.length > 0 && !part.startsWith('.') && !part.endsWith('.lock'));
};

export const sanitizeBranchSlug = (value: string): string => {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return slug || 'worktree';
};

export const suggestBranchNameFromPrompt = (prompt: string): string => {
  const words = prompt
    .trim()
    .split(/\s+/)
    .slice(0, 5)
    .join(' ');
  const slug = sanitizeBranchSlug(words);
  return `task/${slug}`;
};

export const stripRemotePrefix = (branch: string): string => {
  const trimmed = branch.trim();
  if (trimmed.startsWith('origin/')) return trimmed.slice('origin/'.length);
  return trimmed;
};

export const buildFanOutBranchName = (baseBranchName: string, provider: string): string => {
  const cleanProvider = sanitizeBranchSlug(provider);
  const trimmed = baseBranchName.trim();
  if (trimmed && isValidGitBranchName(trimmed)) {
    const slashIdx = trimmed.lastIndexOf('/');
    const prefix = slashIdx > 0 ? trimmed.slice(0, slashIdx) : '';
    const leaf = slashIdx > 0 ? trimmed.slice(slashIdx + 1) : trimmed;
    const candidate = prefix
      ? `${prefix}/${sanitizeBranchSlug(leaf)}-${cleanProvider}`
      : `${sanitizeBranchSlug(leaf)}-${cleanProvider}`;
    if (isValidGitBranchName(candidate)) return candidate;
  }
  return `compare/${cleanProvider}`;
};

export const parseWorktreeListPorcelain = (stdout: string): IParsedWorktreeEntry[] => {
  const entries: IParsedWorktreeEntry[] = [];
  const blocks = stdout.trim().split(/\r?\n\r?\n/);

  for (const block of blocks) {
    if (!block.trim()) continue;
    let wtPath = '';
    let head = '';
    let branch: string | null = null;
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('worktree ')) {
        wtPath = line.slice('worktree '.length).trim();
      } else if (line.startsWith('HEAD ')) {
        head = line.slice('HEAD '.length).trim();
      } else if (line.startsWith('branch ')) {
        const ref = line.slice('branch '.length).trim();
        branch = ref.startsWith('refs/heads/') ? ref.slice('refs/heads/'.length) : ref;
      }
    }
    if (wtPath) {
      entries.push({ path: wtPath, head, branch });
    }
  }

  return entries;
};
