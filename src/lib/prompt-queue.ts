import type { TCliState } from '@/types/timeline';

export interface IQueuedPrompt {
  id: string;
  text: string;
  attachmentPaths: string[];
  createdAt: number;
}

export interface IEnqueuePromptInput {
  text?: string;
  attachmentPaths?: string[];
}

const queuesByTab = new Map<string, IQueuedPrompt[]>();
const listenersByTab = new Map<string, Set<() => void>>();
const EMPTY_QUEUE: IQueuedPrompt[] = [];
let nextIdCounter = 0;

const createPromptId = (): string => {
  nextIdCounter += 1;
  return `pq-${Date.now()}-${nextIdCounter}`;
};

const notifyTabListeners = (tabId: string): void => {
  const listeners = listenersByTab.get(tabId);
  if (!listeners) return;
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      /* ignore subscriber errors */
    }
  });
};

export const shouldQueuePrompt = (cliState: TCliState): boolean => cliState === 'busy';

export const isCliIdleForQueue = (cliState: TCliState): boolean =>
  cliState === 'idle' || cliState === 'ready-for-review';

export const canDrainQueuedPrompt = (
  cliState: TCliState,
  terminalConnected: boolean,
  isDispatching: boolean,
): boolean => terminalConnected && !isDispatching && isCliIdleForQueue(cliState);

export const getQueuedPrompts = (tabId: string): IQueuedPrompt[] => {
  if (!tabId) return EMPTY_QUEUE;
  return queuesByTab.get(tabId) ?? EMPTY_QUEUE;
};

export const enqueuePrompt = (tabId: string, input: IEnqueuePromptInput): IQueuedPrompt | null => {
  if (!tabId) return null;
  const text = typeof input.text === 'string' ? input.text : '';
  const attachmentPaths = Array.isArray(input.attachmentPaths)
    ? input.attachmentPaths.filter((p): p is string => typeof p === 'string' && p.length > 0)
    : [];

  if (!text.trim() && attachmentPaths.length === 0) {
    return null;
  }

  const item: IQueuedPrompt = {
    id: createPromptId(),
    text,
    attachmentPaths,
    createdAt: Date.now(),
  };

  const current = queuesByTab.get(tabId) ?? EMPTY_QUEUE;
  queuesByTab.set(tabId, [...current, item]);
  notifyTabListeners(tabId);
  return item;
};

export const peekQueuedPrompt = (tabId: string): IQueuedPrompt | undefined => {
  if (!tabId) return undefined;
  return queuesByTab.get(tabId)?.[0];
};

export const dequeuePrompt = (tabId: string): IQueuedPrompt | undefined => {
  if (!tabId) return undefined;
  const current = queuesByTab.get(tabId);
  if (!current || current.length === 0) return undefined;
  const [first, ...rest] = current;
  if (rest.length === 0) {
    queuesByTab.delete(tabId);
  } else {
    queuesByTab.set(tabId, rest);
  }
  notifyTabListeners(tabId);
  return first;
};

export const removeQueuedPrompt = (tabId: string, promptId: string): IQueuedPrompt[] => {
  if (!tabId) return EMPTY_QUEUE;
  const current = queuesByTab.get(tabId);
  if (!current || current.length === 0) return EMPTY_QUEUE;
  const next = current.filter((item) => item.id !== promptId);
  if (next.length === 0) {
    queuesByTab.delete(tabId);
  } else {
    queuesByTab.set(tabId, next);
  }
  notifyTabListeners(tabId);
  return next.length === 0 ? EMPTY_QUEUE : next;
};

export const clearQueuedPromptsForTab = (tabId: string): void => {
  if (!tabId) return;
  if (!queuesByTab.has(tabId)) return;
  queuesByTab.delete(tabId);
  notifyTabListeners(tabId);
};

export const subscribePromptQueue = (tabId: string, listener: () => void): (() => void) => {
  if (!tabId) return () => {};
  let set = listenersByTab.get(tabId);
  if (!set) {
    set = new Set();
    listenersByTab.set(tabId, set);
  }
  set.add(listener);
  return () => {
    const currentSet = listenersByTab.get(tabId);
    if (!currentSet) return;
    currentSet.delete(listener);
    if (currentSet.size === 0) {
      listenersByTab.delete(tabId);
    }
  };
};

export const __resetPromptQueuesForTests = (): void => {
  queuesByTab.clear();
  listenersByTab.clear();
  nextIdCounter = 0;
};
