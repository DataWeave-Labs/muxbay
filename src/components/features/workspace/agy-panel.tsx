import CodexPanel from '@/components/features/workspace/codex-panel';

type TAgyPanelProps = Omit<React.ComponentProps<typeof CodexPanel>, 'provider' | 'updatePrompt' | 'onUpdatePromptResponse'>;

const AgyPanel = (props: TAgyPanelProps) => <CodexPanel {...props} provider="agy" />;

export default AgyPanel;
