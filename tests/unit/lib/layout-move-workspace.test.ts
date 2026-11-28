import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

describe('moveTabBetweenWorkspaces', () => {
  it('moves tab between workspaces, updates sessionName, and calls reconciler before saving source layout', async () => {
    const tmpHome = await fs.mkdtemp(path.join(os.tmpdir(), 'agentmux-move-ws-'));

    try {
      const baseDir = path.join(tmpHome, '.purplemux');
      const ws1Dir = path.join(baseDir, 'workspaces', 'ws-src');
      const ws2Dir = path.join(baseDir, 'workspaces', 'ws-dst');
      await fs.mkdir(ws1Dir, { recursive: true });
      await fs.mkdir(ws2Dir, { recursive: true });

      await fs.writeFile(
        path.join(baseDir, 'workspaces.json'),
        JSON.stringify({
          workspaces: [
            { id: 'ws-src', name: 'Source', directories: [tmpHome] },
            { id: 'ws-dst', name: 'Target', directories: [tmpHome] },
          ],
          sidebarCollapsed: false,
          sidebarWidth: 240,
          updatedAt: new Date().toISOString(),
        }),
      );

      await fs.writeFile(
        path.join(ws1Dir, 'layout.json'),
        JSON.stringify({
          root: {
            type: 'pane',
            id: 'pane-src',
            tabs: [
              { id: 'tab-move', sessionName: 'pt-ws-src-pane-src-tab-move', name: 'Task', order: 0, panelType: 'claude-code' },
              { id: 'tab-stay', sessionName: 'pt-ws-src-pane-src-tab-stay', name: 'Stay', order: 1 },
            ],
            activeTabId: 'tab-move',
          },
          activePaneId: 'pane-src',
          updatedAt: new Date().toISOString(),
        }),
      );

      await fs.writeFile(
        path.join(ws2Dir, 'layout.json'),
        JSON.stringify({
          root: {
            type: 'pane',
            id: 'pane-dst',
            tabs: [
              { id: 'tab-existing', sessionName: 'pt-ws-dst-pane-dst-tab-existing', name: 'Main', order: 0 },
            ],
            activeTabId: 'tab-existing',
          },
          activePaneId: 'pane-dst',
          updatedAt: new Date().toISOString(),
        }),
      );

      vi.resetModules();
      vi.doMock('os', () => ({ default: { homedir: () => tmpHome }, homedir: () => tmpHome }));
      vi.doMock('@/lib/tmux', () => ({
        createSession: vi.fn().mockResolvedValue(undefined),
        hasSession: vi.fn().mockResolvedValue(true),
        killSession: vi.fn().mockResolvedValue(undefined),
        renameSession: vi.fn().mockResolvedValue(undefined),
        resolveExistingDir: vi.fn().mockResolvedValue(tmpHome),
        sendKeys: vi.fn().mockResolvedValue(undefined),
        getSessionCwd: vi.fn().mockResolvedValue(tmpHome),
        workspaceSessionName: (wsId: string, paneId: string, tabId: string) => `pt-${wsId}-${paneId}-${tabId}`,
      }));

      const { moveTabBetweenWorkspaces, setLayoutReconciler } = await import('@/lib/layout-store');
      const { renameSession } = await import('@/lib/tmux');

      const events: string[] = [];
      setLayoutReconciler({
        moveTabToWorkspace: (tabId, toWsId, newSession) => {
          events.push(`move:${tabId}->${toWsId}:${newSession}`);
        },
        reconcileWorkspaceTabs: (wsId, validTabIds) => {
          events.push(`reconcile:${wsId}:${validTabIds.join(',')}`);
        },
        removeWorkspaceTabs: () => {},
      });

      expect(await moveTabBetweenWorkspaces('ws-src', 'pane-src', 'tab-move', 'ws-src')).toBeNull();

      const res = await moveTabBetweenWorkspaces('ws-src', 'pane-src', 'tab-move', 'ws-dst');
      expect(res).not.toBeNull();
      expect(res!.tab.sessionName).toBe('pt-ws-dst-pane-dst-tab-move');
      expect(renameSession).toHaveBeenCalledWith('pt-ws-src-pane-src-tab-move', 'pt-ws-dst-pane-dst-tab-move');

      expect(res!.fromLayout.root.type === 'pane' && res!.fromLayout.root.tabs.map((t) => t.id)).toEqual(['tab-stay']);
      expect(res!.toLayout.root.type === 'pane' && res!.toLayout.root.tabs.map((t) => t.id)).toEqual(['tab-existing', 'tab-move']);

      // Critical invariant: StatusManager move happens BEFORE source workspace reconciler runs
      const moveIdx = events.findIndex((e) => e.startsWith('move:'));
      const reconcileSrcIdx = events.findIndex((e) => e.startsWith('reconcile:ws-src:'));
      expect(moveIdx).toBeGreaterThanOrEqual(0);
      expect(reconcileSrcIdx).toBeGreaterThan(moveIdx);
    } finally {
      vi.doUnmock('os');
      vi.doUnmock('@/lib/tmux');
      await fs.rm(tmpHome, { recursive: true, force: true }).catch(() => {});
    }
  });

  afterEach(() => {
    vi.resetModules();
  });
});
