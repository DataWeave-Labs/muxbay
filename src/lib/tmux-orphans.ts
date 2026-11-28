import { listDetailedSessions, type ITmuxSessionSummary } from '@/lib/tmux';
import { getWorkspaces } from '@/lib/workspace-store';
import { collectAllTabs, readLayoutFile, resolveLayoutFile } from '@/lib/layout-store';

export interface IOrphanTmuxSession extends ITmuxSessionSummary {
  isManaged: boolean;
}

export interface ITmuxSessionsInventory {
  total: number;
  attachedCount: number;
  orphans: IOrphanTmuxSession[];
  allSessions: ITmuxSessionSummary[];
}

export const findOrphanTmuxSessions = (
  sessions: ITmuxSessionSummary[],
  attachedSessionNames: ReadonlySet<string>,
): IOrphanTmuxSession[] => {
  return sessions
    .filter((s) => !attachedSessionNames.has(s.name))
    .map((s) => ({
      ...s,
      isManaged: s.name.startsWith('pt-'),
    }))
    .sort((a, b) => (b.lastActivityAt ?? b.createdAt ?? 0) - (a.lastActivityAt ?? a.createdAt ?? 0));
};

export const getTmuxSessionsInventory = async (): Promise<ITmuxSessionsInventory> => {
  const { workspaces } = await getWorkspaces();
  const layouts = await Promise.all(
    workspaces.map((ws) => readLayoutFile(resolveLayoutFile(ws.id)).catch(() => null)),
  );

  const attachedSessionNames = new Set<string>();
  for (const layout of layouts) {
    if (!layout) continue;
    for (const tab of collectAllTabs(layout.root)) {
      if (tab.sessionName && tab.panelType !== 'web-browser') {
        attachedSessionNames.add(tab.sessionName);
      }
    }
  }

  const allSessions = await listDetailedSessions();
  const orphans = findOrphanTmuxSessions(allSessions, attachedSessionNames);

  return {
    total: allSessions.length,
    attachedCount: allSessions.length - orphans.length,
    orphans,
    allSessions,
  };
};
