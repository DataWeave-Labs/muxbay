import MobileCodexPanel from '@/components/features/mobile/mobile-codex-panel';

type TMobileAgyPanelProps = Omit<React.ComponentProps<typeof MobileCodexPanel>, 'provider' | 'updatePrompt' | 'onUpdatePromptResponse'>;

const MobileAgyPanel = (props: TMobileAgyPanelProps) => <MobileCodexPanel {...props} provider="agy" />;

export default MobileAgyPanel;
