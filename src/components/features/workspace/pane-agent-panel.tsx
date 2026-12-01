import type { ComponentProps, MutableRefObject } from 'react';
import ClaudeCodePanel from '@/components/features/workspace/claude-code-panel';
import CodexPanel from '@/components/features/workspace/codex-panel';
import PiPanel from '@/components/features/workspace/pi-panel';
import OmpPanel from '@/components/features/workspace/omp-panel';
import AgyPanel from '@/components/features/workspace/agy-panel';
import WebInputBar from '@/components/features/workspace/web-input-bar';
import QuickPromptBar from '@/components/features/workspace/quick-prompt-bar';
import type { IQuickPrompt } from '@/hooks/use-quick-prompts';
import type { ITab, TPanelType } from '@/types/terminal';
import type { TCliState } from '@/types/timeline';
import type { TConnectionStatus } from '@/types/terminal';

interface IPaneAgentPanelProps {
  activeTab: ITab | null | undefined;
  activeTabId: string | null;
  activePanelType: TPanelType | null | undefined;
  activeTabCwd?: string;
  claudeSessionId: string | null;
  showInitialLoading: boolean;
  isAgentPanel: boolean;
  agentInputVisible: boolean;
  layoutWsId: string | null;
  claudeCliState: TCliState;
  status: TConnectionStatus;
  quickPrompts: IQuickPrompt[];
  trustPrompt: ComponentProps<typeof ClaudeCodePanel>['trustPrompt'];
  onTrustResponse: ComponentProps<typeof ClaudeCodePanel>['onTrustResponse'];
  codexUpdatePrompt: ComponentProps<typeof CodexPanel>['updatePrompt'];
  onCodexUpdateResponse: ComponentProps<typeof CodexPanel>['onUpdatePromptResponse'];
  scrollToBottomRef: MutableRefObject<(() => void) | undefined>;
  addPendingMessageRef: MutableRefObject<((text: string, options?: { autoHide?: boolean; attachmentPlaceholder?: boolean }) => string) | undefined>;
  removePendingMessageRef: MutableRefObject<((id: string) => void) | undefined>;
  focus: () => void;
  focusInputRef: ComponentProps<typeof WebInputBar>['focusInputRef'];
  setInputValueRef: ComponentProps<typeof WebInputBar>['setInputValueRef'];
  attachFilesRef: ComponentProps<typeof WebInputBar>['attachFilesRef'];
  sendWebStdin: (data: string) => void;
  onSwitchToTerminal: () => void;
  onNewClaudeSession: () => void;
  onNewCodexSession: () => void;
  onNewPiSession: () => void;
  onNewOmpSession: () => void;
  onNewAgySession: () => void;
  onRestartClaudeSession: () => void;
  onRestartCodexSession: () => void;
  onRestartPiSession: () => void;
  onRestartAgySession: () => void;
  onScrollToBottom: () => void;
  onOptimisticSend: (text: string) => void;
  onAddPendingMessage: (text: string, options?: { autoHide?: boolean; attachmentPlaceholder?: boolean }) => string;
  onRemovePendingMessage: (id: string) => void;
  onSelectQuickPrompt: (content: string) => void;
}

const PaneAgentPanel = ({
  activeTab,
  activeTabId,
  activePanelType,
  activeTabCwd,
  claudeSessionId,
  showInitialLoading,
  isAgentPanel,
  agentInputVisible,
  layoutWsId,
  claudeCliState,
  status,
  quickPrompts,
  trustPrompt,
  onTrustResponse,
  codexUpdatePrompt,
  onCodexUpdateResponse,
  scrollToBottomRef,
  addPendingMessageRef,
  removePendingMessageRef,
  focus,
  focusInputRef,
  setInputValueRef,
  attachFilesRef,
  sendWebStdin,
  onSwitchToTerminal,
  onNewClaudeSession,
  onNewCodexSession,
  onNewPiSession,
  onNewOmpSession,
  onNewAgySession,
  onRestartClaudeSession,
  onRestartCodexSession,
  onRestartPiSession,
  onRestartAgySession,
  onScrollToBottom,
  onOptimisticSend,
  onAddPendingMessage,
  onRemovePendingMessage,
  onSelectQuickPrompt,
}: IPaneAgentPanelProps) => {
  const isClaudeCode = activePanelType === 'claude-code';
  const isCodex = activePanelType === 'codex-cli';
  const isPi = activePanelType === 'pi-cli';
  const isOmp = activePanelType === 'omp-cli';
  const isAgy = activePanelType === 'agy-cli';
  const resolvedCwd = activeTabCwd || activeTab?.cwd;

  return (
    <>
      {isClaudeCode && activeTab && !showInitialLoading && activeTabId && (
        <ClaudeCodePanel
          key={activeTab.sessionName}
          tabId={activeTabId}
          sessionName={activeTab.sessionName}
          claudeSessionId={claudeSessionId}
          cwd={resolvedCwd}
          onClose={onSwitchToTerminal}
          onNewSession={onNewClaudeSession}
          scrollToBottomRef={scrollToBottomRef}
          addPendingMessageRef={addPendingMessageRef}
          removePendingMessageRef={removePendingMessageRef}
          trustPrompt={trustPrompt}
          onTrustResponse={onTrustResponse}
        />
      )}
      {isCodex && activeTab && !showInitialLoading && activeTabId && (
        <CodexPanel
          key={activeTab.sessionName}
          tabId={activeTabId}
          sessionName={activeTab.sessionName}
          cwd={resolvedCwd}
          onClose={onSwitchToTerminal}
          onNewSession={onNewCodexSession}
          onRestart={onRestartCodexSession}
          updatePrompt={codexUpdatePrompt}
          onUpdatePromptResponse={onCodexUpdateResponse}
          trustPrompt={trustPrompt}
          onTrustResponse={onTrustResponse}
          scrollToBottomRef={scrollToBottomRef}
          addPendingMessageRef={addPendingMessageRef}
          removePendingMessageRef={removePendingMessageRef}
        />
      )}
      {isPi && activeTab && !showInitialLoading && activeTabId && (
        <PiPanel
          key={activeTab.sessionName}
          tabId={activeTabId}
          sessionName={activeTab.sessionName}
          cwd={resolvedCwd}
          onClose={onSwitchToTerminal}
          onNewSession={onNewPiSession}
          onRestart={onRestartPiSession}
          trustPrompt={trustPrompt}
          onTrustResponse={onTrustResponse}
          scrollToBottomRef={scrollToBottomRef}
          addPendingMessageRef={addPendingMessageRef}
          removePendingMessageRef={removePendingMessageRef}
        />
      )}
      {isOmp && activeTab && !showInitialLoading && activeTabId && (
        <OmpPanel
          key={activeTab.sessionName}
          tabId={activeTabId}
          sessionName={activeTab.sessionName}
          cwd={resolvedCwd}
          onClose={onSwitchToTerminal}
          onNewSession={onNewOmpSession}
          onRestart={onRestartPiSession}
          trustPrompt={trustPrompt}
          onTrustResponse={onTrustResponse}
          scrollToBottomRef={scrollToBottomRef}
          addPendingMessageRef={addPendingMessageRef}
          removePendingMessageRef={removePendingMessageRef}
        />
      )}
      {isAgy && activeTab && !showInitialLoading && activeTabId && (
        <AgyPanel
          key={activeTab.sessionName}
          tabId={activeTabId}
          sessionName={activeTab.sessionName}
          cwd={resolvedCwd}
          onClose={onSwitchToTerminal}
          onNewSession={onNewAgySession}
          onRestart={onRestartAgySession}
          trustPrompt={trustPrompt}
          onTrustResponse={onTrustResponse}
          scrollToBottomRef={scrollToBottomRef}
          addPendingMessageRef={addPendingMessageRef}
          removePendingMessageRef={removePendingMessageRef}
        />
      )}
      {isAgentPanel && !showInitialLoading && agentInputVisible && (
        <WebInputBar
          key={activeTabId}
          tabId={activeTabId ?? undefined}
          wsId={layoutWsId ?? undefined}
          sessionName={activeTab?.sessionName}
          agentSessionId={claudeSessionId}
          provider={isCodex ? 'codex' : (isPi || isOmp) ? 'pi' : isAgy ? 'agy' : 'claude'}
          cliState={claudeCliState}
          sendStdin={sendWebStdin}
          terminalWsConnected={status === 'connected'}
          visible
          focusTerminal={focus}
          focusInputRef={focusInputRef}
          setInputValueRef={setInputValueRef}
          onRestartSession={isCodex ? onRestartCodexSession : (isPi || isOmp) ? onRestartPiSession : isAgy ? onRestartAgySession : onRestartClaudeSession}
          onSend={onScrollToBottom}
          onOptimisticSend={onOptimisticSend}
          onAddPendingMessage={onAddPendingMessage}
          onRemovePendingMessage={onRemovePendingMessage}
          attachFilesRef={attachFilesRef}
        />
      )}
      {isAgentPanel && !showInitialLoading && agentInputVisible && activeTabId && (
        <QuickPromptBar
          prompts={quickPrompts}
          visible
          onSelect={onSelectQuickPrompt}
        />
      )}
    </>
  );
};

export default PaneAgentPanel;
