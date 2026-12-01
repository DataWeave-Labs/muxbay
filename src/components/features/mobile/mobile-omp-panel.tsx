import MobileCodexPanel from '@/components/features/mobile/mobile-codex-panel';

type TMobileOmpPanelProps = Omit<React.ComponentProps<typeof MobileCodexPanel>, 'provider' | 'updatePrompt' | 'onUpdatePromptResponse'>;

const MobileOmpPanel = (props: TMobileOmpPanelProps) => <MobileCodexPanel {...props} provider="omp" />;

export default MobileOmpPanel;
