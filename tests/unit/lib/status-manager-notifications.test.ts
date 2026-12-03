import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WebSocket } from 'ws';
import '@/lib/providers';
import { StatusManager } from '@/lib/status-manager';
import { resolveNativeNotificationType } from '@/hooks/use-native-notification';
import type { ITabStatusEntry } from '@/types/status';

const makeTabEntry = (overrides: Partial<ITabStatusEntry> = {}): ITabStatusEntry => ({
  cliState: 'busy',
  workspaceId: 'ws-1',
  tabName: 'Gemini',
  tmuxSession: 'pt-ws-1-pane-1-tab-1',
  panelType: 'agy-cli',
  agentProviderId: 'agy',
  agentSessionId: '11111111-1111-1111-1111-111111111111',
  busySince: Date.now(),
  eventSeq: 1,
  lastEvent: { name: 'prompt-submit', at: Date.now(), seq: 1 },
  ...overrides,
});

const attachMockClient = (manager: StatusManager) => {
  const messages: Array<Record<string, unknown>> = [];
  const ws = {
    readyState: WebSocket.OPEN,
    bufferedAmount: 0,
    send: (raw: string) => {
      messages.push(JSON.parse(raw) as Record<string, unknown>);
    },
    close: () => {},
  } as unknown as WebSocket;
  manager.addClient(ws);
  return messages;
};

describe('StatusManager stop settle, needs-input, and subagent isolation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('defers stop transition until stopSettleMs expires and only then broadcasts stop', async () => {
    const manager = new StatusManager({ stopSettleMs: 2500 });
    const messages = attachMockClient(manager);
    manager.registerTab('tab-1', makeTabEntry());

    manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'stop');
    expect(manager.getTabCliState('tab-1')).toBe('busy');
    expect(messages.some((m) => m.type === 'status:hook-event' && (m.event as { name?: string })?.name === 'stop')).toBe(false);

    await vi.advanceTimersByTimeAsync(2400);
    expect(manager.getTabCliState('tab-1')).toBe('busy');

    await vi.advanceTimersByTimeAsync(200);
    expect(manager.getTabCliState('tab-1')).toBe('ready-for-review');
    expect(messages.some((m) => m.type === 'status:hook-event' && (m.event as { name?: string })?.name === 'stop')).toBe(true);
    manager.shutdown();
  });

  it.each([
    'prompt-submit',
    'activity',
    'summary-update',
    'notification',
    'interrupt',
  ] as const)('cancels pending stop when %s arrives during settle window', async (canceller) => {
    const manager = new StatusManager({ stopSettleMs: 2500 });
    manager.registerTab('tab-1', makeTabEntry());

    manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'stop');
    expect(manager.getTabCliState('tab-1')).toBe('busy');

    await vi.advanceTimersByTimeAsync(1000);

    if (canceller === 'activity') {
      manager.handleProviderEvent('agy', 'pt-ws-1-pane-1-tab-1', { kind: 'activity' });
    } else if (canceller === 'summary-update') {
      manager.handleProviderEvent('agy', 'pt-ws-1-pane-1-tab-1', { kind: 'summary-update', summary: '$ ls' });
    } else if (canceller === 'notification') {
      manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'notification', 'permission_prompt');
    } else {
      manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', canceller);
    }

    await vi.advanceTimersByTimeAsync(3000);
    expect(manager.getTabCliState('tab-1')).not.toBe('ready-for-review');
    manager.shutdown();
  });

  it('ignores stop when tab is already idle or inactive', async () => {
    const manager = new StatusManager({ stopSettleMs: 2500 });
    manager.registerTab('tab-idle', makeTabEntry({ cliState: 'idle', tmuxSession: 'sess-idle' }));
    manager.registerTab('tab-inactive', makeTabEntry({ cliState: 'inactive', tmuxSession: 'sess-inactive' }));

    manager.updateTabFromHook('sess-idle', 'stop');
    manager.updateTabFromHook('sess-inactive', 'stop');
    await vi.advanceTimersByTimeAsync(3000);

    expect(manager.getTabCliState('tab-idle')).toBe('idle');
    expect(manager.getTabCliState('tab-inactive')).toBe('inactive');
    manager.shutdown();
  });

  it('supports elicitation_dialog and question_prompt for needs-input and recovers on activity/summary-update', () => {
    const manager = new StatusManager({ stopSettleMs: 2500 });
    manager.registerTab('tab-1', makeTabEntry());

    manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'notification', 'idle_prompt');
    expect(manager.getTabCliState('tab-1')).toBe('busy');

    manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'notification', 'elicitation_dialog');
    expect(manager.getTabCliState('tab-1')).toBe('needs-input');

    manager.handleProviderEvent('agy', 'pt-ws-1-pane-1-tab-1', { kind: 'activity' });
    expect(manager.getTabCliState('tab-1')).toBe('busy');

    manager.updateTabFromHook('pt-ws-1-pane-1-tab-1', 'notification', 'question_prompt');
    expect(manager.getTabCliState('tab-1')).toBe('needs-input');

    manager.handleProviderEvent('agy', 'pt-ws-1-pane-1-tab-1', { kind: 'summary-update', summary: 'Reading file' });
    expect(manager.getTabCliState('tab-1')).toBe('busy');
    manager.shutdown();
  });

  it('rejects agy subagent hooks before mutating parent session metadata', async () => {
    const tmpAgyDir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-subagent-'));
    const parentId = '11111111-1111-1111-1111-111111111111';
    const subagentId = '22222222-2222-2222-2222-222222222222';
    try {
      const subDir = path.join(tmpAgyDir, 'brain', parentId, '.system_generated', 'subagents');
      await fs.mkdir(subDir, { recursive: true });
      await fs.writeFile(path.join(subDir, `${subagentId}.json`), JSON.stringify({ conversationId: subagentId }));

      const manager = new StatusManager({ stopSettleMs: 0 });
      manager.registerTab('tab-1', makeTabEntry({ agentSessionId: parentId }));

      const accepted = await manager.shouldAcceptProviderHook('agy', 'pt-ws-1-pane-1-tab-1', subagentId, {
        isSessionStart: true,
        agyDir: tmpAgyDir,
      });
      expect(accepted).toBe(false);
      expect(manager.getAllForClient()['tab-1']?.agentSessionId).toBe(parentId);
      manager.shutdown();
    } finally {
      await fs.rm(tmpAgyDir, { recursive: true, force: true });
    }
  });
});

describe('resolveNativeNotificationType', () => {
  it('only fires task-complete from busy or needs-input, and suppresses input-required from unknown/inactive', () => {
    expect(resolveNativeNotificationType('busy', 'ready-for-review')).toBe('task-complete');
    expect(resolveNativeNotificationType('needs-input', 'ready-for-review')).toBe('task-complete');
    expect(resolveNativeNotificationType('unknown', 'ready-for-review')).toBeNull();
    expect(resolveNativeNotificationType('inactive', 'ready-for-review')).toBeNull();
    expect(resolveNativeNotificationType('idle', 'ready-for-review')).toBeNull();
    expect(resolveNativeNotificationType(undefined, 'ready-for-review')).toBeNull();

    expect(resolveNativeNotificationType('busy', 'needs-input')).toBe('input-required');
    expect(resolveNativeNotificationType('unknown', 'needs-input')).toBeNull();
    expect(resolveNativeNotificationType('inactive', 'needs-input')).toBeNull();
  });
});
