import { useCallback, useEffect, useState } from 'react';
import { isAgentModePromptSuppressed, suppressAgentModePrompt } from '@/lib/agent-mode-prompt-storage';
import {
  isAgentPanelType,
  type IAgentCheckResponse,
  type TAgentPanelType,
} from '@/lib/agent-check';
import type { TPanelType } from '@/types/terminal';

export interface IAgentModePrompt {
  tabId: string;
  providerId: string;
  displayName: string;
  panelType: TAgentPanelType;
  sessionId: string | null;
  resumable: boolean;
}

interface IUsePaneAgentCheckOptions {
  activeTabId: string | null;
  activePanelType: TPanelType | null | undefined;
  activeSessionName: string | undefined;
  agentProcess: boolean | null;
}

const usePaneAgentCheck = ({
  activeTabId,
  activePanelType,
  activeSessionName,
  agentProcess,
}: IUsePaneAgentCheckOptions) => {
  const [agentModePrompt, setAgentModePrompt] = useState<IAgentModePrompt | null>(null);

  const handleAgentCheckResult = useCallback((tabId: string, data: IAgentCheckResponse) => {
    if (data.running !== true || !isAgentPanelType(data.providerPanelType)) {
      setAgentModePrompt((prev) => (prev?.tabId === tabId ? null : prev));
      return;
    }

    const providerId = typeof data.providerId === 'string' && data.providerId
      ? data.providerId
      : data.providerPanelType;
    if (isAgentModePromptSuppressed(tabId, providerId)) return;
    suppressAgentModePrompt(tabId, providerId, false);

    const displayName = typeof data.providerDisplayName === 'string' && data.providerDisplayName
      ? data.providerDisplayName
      : providerId;
    setAgentModePrompt({
      tabId,
      providerId,
      displayName,
      panelType: data.providerPanelType,
      sessionId: typeof data.sessionId === 'string' && data.sessionId ? data.sessionId : null,
      resumable: data.resumable === true,
    });
  }, []);

  useEffect(() => {
    if (!activeTabId || agentProcess !== true || activePanelType !== 'terminal') {
      setAgentModePrompt(null);
      return;
    }
    setAgentModePrompt((prev) => (prev && prev.tabId !== activeTabId ? null : prev));
  }, [activeTabId, agentProcess, activePanelType]);

  useEffect(() => {
    if (!activeTabId || agentProcess !== true || activePanelType !== 'terminal') return;
    if (!activeSessionName) return;

    let cancelled = false;
    fetch(`/api/check-agent?session=${activeSessionName}`)
      .then((res) => res.json())
      .then((data: IAgentCheckResponse) => {
        if (!cancelled) handleAgentCheckResult(activeTabId, data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeTabId, activePanelType, activeSessionName, agentProcess, handleAgentCheckResult]);

  const dismissAgentModePrompt = useCallback(() => {
    setAgentModePrompt((prev) => {
      if (prev) {
        suppressAgentModePrompt(prev.tabId, prev.providerId, true);
      }
      return null;
    });
  }, []);

  return {
    agentModePrompt,
    setAgentModePrompt,
    handleAgentCheckResult,
    dismissAgentModePrompt,
  };
};

export default usePaneAgentCheck;
