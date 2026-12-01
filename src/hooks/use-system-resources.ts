import { useState, useEffect } from 'react';
import isElectron from '@/hooks/use-is-electron';

interface ISystemResources {
  cpu: number;
  memory: { used: number };
  tmuxSessions: number;
}

const getElectronAPI = () =>
  isElectron
    ? (window as unknown as { electronAPI: { getSystemResources: () => Promise<{ cpu: number; memory: { used: number } }> } }).electronAPI
    : null;

const useSystemResources = (intervalMs = 3000) => {
  const [resources, setResources] = useState<ISystemResources | null>(null);

  useEffect(() => {
    const api = getElectronAPI();
    if (!api) return;

    let mounted = true;
    let currentController: AbortController | null = null;

    const poll = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      currentController?.abort();
      const controller = new AbortController();
      currentController = controller;
      try {
        const [metrics, tmux] = await Promise.all([
          api.getSystemResources(),
          fetch('/api/system/tmux-sessions', { signal: controller.signal }).then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json() as Promise<{ count: number }>;
          }),
        ]);
        if (mounted && !controller.signal.aborted) {
          setResources({
            cpu: metrics.cpu,
            memory: metrics.memory,
            tmuxSessions: tmux.count,
          });
        }
      } catch {
        // ignore
      }
    };

    poll();
    const timer = setInterval(poll, intervalMs);
    const onVisibilityChange = () => {
      if (!document.hidden) void poll();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mounted = false;
      currentController?.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [intervalMs]);

  return resources;
};

export default useSystemResources;
