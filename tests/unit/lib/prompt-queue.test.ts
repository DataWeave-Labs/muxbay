import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetPromptQueuesForTests,
  canDrainQueuedPrompt,
  clearQueuedPromptsForTab,
  dequeuePrompt,
  enqueuePrompt,
  getQueuedPrompts,
  peekQueuedPrompt,
  removeQueuedPrompt,
  shouldQueuePrompt,
  subscribePromptQueue,
} from '@/lib/prompt-queue';

describe('prompt-queue', () => {
  beforeEach(() => {
    __resetPromptQueuesForTests();
  });

  it('queues prompts FIFO per tab and rejects empty inputs', () => {
    expect(enqueuePrompt('tab-1', { text: '   ' })).toBeNull();
    expect(enqueuePrompt('', { text: 'ignored' })).toBeNull();

    const first = enqueuePrompt('tab-1', { text: 'Run tests' });
    const second = enqueuePrompt('tab-1', { text: '', attachmentPaths: ['/tmp/shot.png'] });

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(getQueuedPrompts('tab-1')).toHaveLength(2);
    expect(peekQueuedPrompt('tab-1')?.id).toBe(first?.id);

    expect(dequeuePrompt('tab-1')?.text).toBe('Run tests');
    expect(dequeuePrompt('tab-1')?.attachmentPaths).toEqual(['/tmp/shot.png']);
    expect(dequeuePrompt('tab-1')).toBeUndefined();
    expect(getQueuedPrompts('tab-1')).toHaveLength(0);
  });

  it('removes individual items and clears a tab queue on close', () => {
    const listener = vi.fn();
    const unsub = subscribePromptQueue('tab-2', listener);

    const a = enqueuePrompt('tab-2', { text: 'first' })!;
    const b = enqueuePrompt('tab-2', { text: 'second' })!;
    expect(listener).toHaveBeenCalledTimes(2);

    const remaining = removeQueuedPrompt('tab-2', a.id);
    expect(remaining.map((item) => item.id)).toEqual([b.id]);

    clearQueuedPromptsForTab('tab-2');
    expect(getQueuedPrompts('tab-2')).toEqual([]);
    unsub();
  });

  it('only queues while busy (not needs-input) and drains only when idle and connected', () => {
    expect(shouldQueuePrompt('busy')).toBe(true);
    expect(shouldQueuePrompt('needs-input')).toBe(false);
    expect(shouldQueuePrompt('idle')).toBe(false);

    expect(canDrainQueuedPrompt('idle', true, false)).toBe(true);
    expect(canDrainQueuedPrompt('ready-for-review', true, false)).toBe(true);
    expect(canDrainQueuedPrompt('busy', true, false)).toBe(false);
    expect(canDrainQueuedPrompt('idle', false, false)).toBe(false);
    expect(canDrainQueuedPrompt('idle', true, true)).toBe(false);
  });
});
