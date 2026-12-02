import {
  listDetailedSessions,
  listDetailedSessionsOnSocket,
  type ITmuxSessionSummary,
} from '@/lib/tmux';
import { getWorkspaces } from '@/lib/workspace-store';
import { collectAllTabs, readLayoutFile, resolveLayoutFile } from '@/lib/layout-store';
import { getChildPids, getProcessArgs } from '@/lib/process-utils';
import {
  listLiveClaudePidSessions,
  type ILiveClaudePidSession,
} from '@/lib/providers/claude/session-detection';

export type TOrphanAgentProvider = 'claude' | 'codex' | 'agy' | 'pi';

export interface IOrphanTmuxSession extends ITmuxSessionSummary {
  isManaged: boolean;
  socket?: 'purple' | 'default';
  agentProvider?: TOrphanAgentProvider;
  agentStatus?: 'busy' | 'idle' | null;
  source?: 'tmux' | 'process';
}

export interface ITmuxSessionsInventory {
  total: number;
  attachedCount: number;
  orphans: IOrphanTmuxSession[];
  allSessions: ITmuxSessionSummary[];
}

const SEMVER_CMD_RE = /^\d+\.\d+[\d.]*$/;

const collectPaneTreePids = async (rootPid: number): Promise<number[]> => {
  if (rootPid <= 0) return [];
  const direct = await getChildPids(rootPid);
  const grandchildren = direct.length > 0
    ? (await Promise.all(direct.map(getChildPids))).flat()
    : [];
  return [rootPid, ...direct, ...grandchildren];
};

const detectProviderFromArgs = (args: string): TOrphanAgentProvider | null => {
  if (/\bclaude\b/.test(args)) return 'claude';
  if (/\bcodex\b/.test(args)) return 'codex';
  if (/\bagy\b/.test(args) || /\bgemini\b/.test(args)) return 'agy';
  if (/\bpi\b/.test(args)) return 'pi';
  return null;
};

const normalizeAgentCommand = (
  command: string,
  provider: TOrphanAgentProvider | null,
): string => {
  if (!provider) return command;
  if (!command || SEMVER_CMD_RE.test(command)) return provider;
  return command;
};

const inspectSessionAgent = async (
  session: ITmuxSessionSummary,
  liveClaudeByPid: ReadonlyMap<number, ILiveClaudePidSession>,
  liveClaudeByTmuxSession: ReadonlyMap<string, ILiveClaudePidSession>,
): Promise<{
  provider: TOrphanAgentProvider | null;
  status: 'busy' | 'idle' | null;
  matchedPids: number[];
}> => {
  const byTmux = liveClaudeByTmuxSession.get(session.name);
  if (byTmux) {
    return {
      provider: 'claude',
      status: byTmux.status,
      matchedPids: [byTmux.pid],
    };
  }

  const pids = await collectPaneTreePids(session.pid);
  for (const pid of pids) {
    const claude = liveClaudeByPid.get(pid);
    if (claude) {
      return {
        provider: 'claude',
        status: claude.status,
        matchedPids: [claude.pid],
      };
    }
  }

  for (const pid of pids) {
    const args = await getProcessArgs(pid);
    if (!args) continue;
    const provider = detectProviderFromArgs(args);
    if (provider) {
      return { provider, status: null, matchedPids: [] };
    }
  }

  const fallbackProvider = detectProviderFromArgs(session.command);
  return { provider: fallbackProvider, status: null, matchedPids: [] };
};

export const findOrphanTmuxSessions = (
  sessions: ITmuxSessionSummary[],
  attachedSessionNames: ReadonlySet<string>,
): IOrphanTmuxSession[] => {
  return sessions
    .filter((s) => !attachedSessionNames.has(s.name))
    .map((s) => ({
      ...s,
      isManaged: s.name.startsWith('pt-'),
      socket: 'purple' as const,
      source: 'tmux' as const,
    }))
    .sort((a, b) => (b.lastActivityAt ?? b.createdAt ?? 0) - (a.lastActivityAt ?? a.createdAt ?? 0));
};

export const getTmuxSessionsInventory = async (): Promise<ITmuxSessionsInventory> => {
  const { workspaces } = await getWorkspaces();
  const layouts = await Promise.all(
    workspaces.map((ws) => readLayoutFile(resolveLayoutFile(ws.id)).catch(() => null)),
  );

  const attachedPurpleSessions = new Set<string>();
  const attachedDefaultSessions = new Set<string>();
  for (const layout of layouts) {
    if (!layout) continue;
    for (const tab of collectAllTabs(layout.root)) {
      if (!tab.sessionName || tab.panelType === 'web-browser') continue;
      if (tab.tmuxSocket === 'default') {
        attachedDefaultSessions.add(tab.sessionName);
      } else {
        attachedPurpleSessions.add(tab.sessionName);
      }
    }
  }

  const [purpleSessions, defaultSessions, liveClaudeList] = await Promise.all([
    listDetailedSessions(),
    listDetailedSessionsOnSocket('default'),
    listLiveClaudePidSessions(),
  ]);

  const liveClaudeByPid = new Map<number, ILiveClaudePidSession>();
  const liveClaudeByTmuxSession = new Map<string, ILiveClaudePidSession>();
  for (const entry of liveClaudeList) {
    liveClaudeByPid.set(entry.pid, entry);
    if (entry.tmux) {
      const tmuxName = entry.tmux.split(':')[0];
      if (tmuxName) liveClaudeByTmuxSession.set(tmuxName, entry);
    }
  }

  const attachedClaudePids = new Set<number>();
  const attachedDefaultSessionObjs = defaultSessions.filter((s) => attachedDefaultSessions.has(s.name));
  await Promise.all(
    [
      ...purpleSessions.filter((s) => attachedPurpleSessions.has(s.name)),
      ...attachedDefaultSessionObjs,
    ].map(async (s) => {
      const byTmux = liveClaudeByTmuxSession.get(s.name);
      if (byTmux) attachedClaudePids.add(byTmux.pid);
      const pids = await collectPaneTreePids(s.pid);
      for (const pid of pids) {
        if (liveClaudeByPid.has(pid)) attachedClaudePids.add(pid);
      }
    }),
  );

  const coveredClaudePids = new Set<number>();

  const purpleOrphans = await Promise.all(
    findOrphanTmuxSessions(purpleSessions, attachedPurpleSessions).map(async (orphan) => {
      const agent = await inspectSessionAgent(orphan, liveClaudeByPid, liveClaudeByTmuxSession);
      for (const pid of agent.matchedPids) coveredClaudePids.add(pid);
      return {
        ...orphan,
        command: normalizeAgentCommand(orphan.command, agent.provider),
        ...(agent.provider ? { agentProvider: agent.provider } : {}),
        ...(agent.status ? { agentStatus: agent.status } : {}),
      };
    }),
  );

  const defaultOrphansRaw = await Promise.all(
    defaultSessions
      .filter((session) => !attachedDefaultSessions.has(session.name))
      .map(async (session): Promise<IOrphanTmuxSession | null> => {
        const agent = await inspectSessionAgent(session, liveClaudeByPid, liveClaudeByTmuxSession);
        if (!agent.provider) return null;
        for (const pid of agent.matchedPids) coveredClaudePids.add(pid);
        return {
          ...session,
          command: normalizeAgentCommand(session.command, agent.provider),
          isManaged: false,
          socket: 'default',
          source: 'tmux',
          agentProvider: agent.provider,
          ...(agent.status ? { agentStatus: agent.status } : {}),
        };
      }),
  );
  const defaultOrphans = defaultOrphansRaw.filter((item): item is IOrphanTmuxSession => item !== null);

  const standaloneProcessOrphans: IOrphanTmuxSession[] = [];
  for (const claude of liveClaudeList) {
    if (attachedClaudePids.has(claude.pid) || coveredClaudePids.has(claude.pid)) continue;
    const tmuxName = claude.tmux?.split(':')[0];
    if (tmuxName && (attachedPurpleSessions.has(tmuxName) || attachedDefaultSessions.has(tmuxName))) {
      continue;
    }

    standaloneProcessOrphans.push({
      name: `claude-pid-${claude.pid}`,
      command: 'claude',
      cwd: claude.cwd,
      pid: claude.pid,
      createdAt: claude.startedAt,
      lastActivityAt: claude.updatedAt ?? claude.startedAt,
      attachedClients: 0,
      isManaged: false,
      source: 'process',
      agentProvider: 'claude',
      ...(claude.status ? { agentStatus: claude.status } : {}),
    });
  }

  const orphans = [...purpleOrphans, ...defaultOrphans, ...standaloneProcessOrphans].sort(
    (a, b) => (b.lastActivityAt ?? b.createdAt ?? 0) - (a.lastActivityAt ?? a.createdAt ?? 0),
  );
  const attachedCount =
    purpleSessions.filter((s) => attachedPurpleSessions.has(s.name)).length +
    attachedDefaultSessionObjs.length;

  return {
    total: purpleSessions.length + attachedDefaultSessionObjs.length,
    attachedCount,
    orphans,
    allSessions: [...purpleSessions, ...attachedDefaultSessionObjs],
  };
};
