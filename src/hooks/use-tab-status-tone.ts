import useConfigStore from '@/hooks/use-config-store';
import useTabStore from '@/hooks/use-tab-store';
import { getTabStatusTone, type TTabStatusTone } from '@/lib/tab-status-tint';

const useTabStatusTone = (tabId: string): TTabStatusTone | null => {
  const enabled = useConfigStore((s) => s.tabStatusColorsEnabled);
  const cliState = useTabStore((s) => s.tabs[tabId]?.cliState);
  return enabled ? getTabStatusTone(cliState) : null;
};

export default useTabStatusTone;
