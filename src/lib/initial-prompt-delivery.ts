import { createLogger } from '@/lib/logger';
import { getStatusManager } from '@/lib/status-manager';
import { getPaneCurrentCommand, hasSession, SAFE_SHELLS, sendPromptText } from '@/lib/tmux';
import { updateTabLastUserMessage } from '@/lib/layout-store';
import type { TPanelType } from '@/types/terminal';

const log = createLogger('initial-prompt');

const POLL_INTERVAL_MS = 500;
const MAX_WAIT_MS = 60_000;
const AGENT_SETTLE_DELAY_MS = 400;
const CUSTOM_CLI_SETTLE_DELAY_MS = 1500;
const PLAIN_SHELL_DELAY_MS = 600;

const AGENT_PANEL_TYPES = new Set<string>(['claude-code', 'codex-cli', 'agy-cli', 'pi-cli', 'omp-cli']);

const g = globalThis as unknown as {
  __ptPendingPromptTimers?: Map<string, ReturnType<typeof setTimeout>>;
};
if (!g.__ptPendingPromptTimers) g.__ptPendingPromptTimers = new Map();

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const cancelInitialPromptDelivery = (tabId: string): void => {
  const timer = g.__ptPendingPromptTimers?.get(tabId);
  if (timer) {
    clearTimeout(timer);
    g.__ptPendingPromptTimers?.delete(tabId);
  }
};

export const scheduleInitialPromptDelivery = (params: {
  tabId: string;
  sessionName: string;
  panelType?: TPanelType;
  hasCommand: boolean;
  prompt: string;
}): void => {
  const trimmedPrompt = params.prompt.trim();
  if (!trimmedPrompt) return;

  cancelInitialPromptDelivery(params.tabId);

  const startedAt = Date.now();
  const isAgent = typeof params.panelType === 'string' && AGENT_PANEL_TYPES.has(params.panelType);

  const scheduleNext = (delayMs: number) => {
    const timer = setTimeout(() => {
      void tick();
    }, delayMs);
    g.__ptPendingPromptTimers!.set(params.tabId, timer);
  };

  const deliver = async () => {
    cancelInitialPromptDelivery(params.tabId);
    if (!(await hasSession(params.sessionName))) return;
    try {
      await sendPromptText(params.sessionName, trimmedPrompt);
      const preview = trimmedPrompt.slice(0, 200);
      getStatusManager().notifyLastUserMessage(params.sessionName, preview);
      await updateTabLastUserMessage(params.sessionName, preview).catch(() => {});
      log.debug(`Delivered initial prompt to ${params.sessionName}`);
    } catch (err) {
      log.warn(`Initial prompt delivery failed for ${params.sessionName}: ${err instanceof Error ? err.message : err}`);
    }
  };

  const tick = async () => {
    if (Date.now() - startedAt > MAX_WAIT_MS) {
      cancelInitialPromptDelivery(params.tabId);
      log.warn(`Timed out waiting for readiness to deliver initial prompt: ${params.sessionName}`);
      return;
    }

    if (!(await hasSession(params.sessionName))) {
      cancelInitialPromptDelivery(params.tabId);
      return;
    }

    if (isAgent) {
      const cliState = getStatusManager().getTabCliState(params.tabId);
      if (cliState === 'busy') {
        cancelInitialPromptDelivery(params.tabId);
        return;
      }
      if (cliState === 'idle') {
        await sleep(AGENT_SETTLE_DELAY_MS);
        if (!g.__ptPendingPromptTimers?.has(params.tabId)) return;
        const settledState = getStatusManager().getTabCliState(params.tabId);
        if (settledState === 'idle') {
          await deliver();
          return;
        }
      }
      scheduleNext(POLL_INTERVAL_MS);
      return;
    }

    if (params.hasCommand) {
      const cmd = await getPaneCurrentCommand(params.sessionName);
      if (cmd && !SAFE_SHELLS.has(cmd)) {
        await sleep(CUSTOM_CLI_SETTLE_DELAY_MS);
        if (!g.__ptPendingPromptTimers?.has(params.tabId)) return;
        await deliver();
        return;
      }
      scheduleNext(POLL_INTERVAL_MS);
      return;
    }

    await sleep(PLAIN_SHELL_DELAY_MS);
    if (!g.__ptPendingPromptTimers?.has(params.tabId)) return;
    await deliver();
  };

  scheduleNext(POLL_INTERVAL_MS);
};
