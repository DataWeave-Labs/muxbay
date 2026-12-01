import { useState } from 'react';
import { useTranslations } from 'next-intl';
import isElectron from '@/hooks/use-is-electron';
import { Bell, Bot, FolderCode, Globe, Layout, Lock, Palette, Settings, SlidersHorizontal, Terminal, Wrench, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import QuickPromptsSettings from '@/components/features/settings/quick-prompts-settings';
import CliProfilesSettings from '@/components/features/settings/cli-profiles-settings';
import SidebarItemsSettings from '@/components/features/settings/sidebar-items-settings';
import TailscaleSettings from '@/components/features/settings/tailscale-settings';
import GeneralTab from '@/components/features/settings/tabs/general-tab';
import AppearanceTab from '@/components/features/settings/tabs/appearance-tab';
import TerminalTab from '@/components/features/settings/tabs/terminal-tab';
import NotificationsTab from '@/components/features/settings/tabs/notifications-tab';
import EditorTab from '@/components/features/settings/tabs/editor-tab';
import AgentTab from '@/components/features/settings/tabs/agent-tab';
import AuthTab from '@/components/features/settings/tabs/auth-tab';
import SystemTab from '@/components/features/settings/tabs/system-tab';

type TSettingsTab = 'general' | 'appearance' | 'terminal' | 'notification' | 'editor' | 'claude' | 'cli-profiles' | 'auth' | 'tailscale' | 'quick-prompts' | 'sidebar-items' | 'system';

interface ISettingsItem {
  id: TSettingsTab;
  labelKey: string;
  icon: React.ReactNode;
  electronOnly?: boolean;
}

const settingsItems: ISettingsItem[] = [
  { id: 'general', labelKey: 'general', icon: <Settings className="h-4 w-4" /> },
  { id: 'appearance', labelKey: 'appearance', icon: <Palette className="h-4 w-4" /> },
  { id: 'terminal', labelKey: 'terminal', icon: <Terminal className="h-4 w-4" /> },
  { id: 'claude', labelKey: 'agent', icon: <Bot className="h-4 w-4" /> },
  { id: 'cli-profiles', labelKey: 'cliProfiles', icon: <SlidersHorizontal className="h-4 w-4" /> },
  { id: 'notification', labelKey: 'notification', icon: <Bell className="h-4 w-4" /> },
  { id: 'editor', labelKey: 'editor', icon: <FolderCode className="h-4 w-4" /> },
  { id: 'auth', labelKey: 'auth', icon: <Lock className="h-4 w-4" /> },
  { id: 'tailscale', labelKey: 'tailscale', icon: <Globe className="h-4 w-4" /> },
  { id: 'quick-prompts', labelKey: 'quickPrompts', icon: <Zap className="h-4 w-4" /> },
  { id: 'sidebar-items', labelKey: 'sidebarItems', icon: <Layout className="h-4 w-4" /> },
  { id: 'system', labelKey: 'system', icon: <Wrench className="h-4 w-4" /> },
];

interface ISettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SettingsDialog = ({ open, onOpenChange }: ISettingsDialogProps) => {
  const t = useTranslations('settings');
  const tc = useTranslations('common');
  const [activeTab, setActiveTab] = useState<TSettingsTab>('general');

  const activeItem = settingsItems.find((item) => item.id === activeTab);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full h-full max-w-full rounded-none md:max-w-3xl md:h-auto md:max-h-[85vh] md:rounded-lg p-0 gap-0 overflow-hidden"
        showCloseButton={false}
      >
        <div className="flex h-full min-h-0 min-w-0 w-full flex-col overflow-hidden md:h-[520px] md:flex-row">
          <div className="flex shrink-0 flex-col border-b bg-muted/30 px-3 pt-3 pb-0 md:p-3 md:w-48 md:border-b-0 md:border-r">
            <div className="mb-2 flex items-center justify-between px-2 md:mb-4">
              <DialogTitle className="text-base font-semibold">{t('title')}</DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="h-6 w-6 opacity-70 hover:opacity-100"
              >
                <X className="h-[18px] w-[18px]" />
                <span className="sr-only">{tc('close')}</span>
              </Button>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-1 pb-2 md:flex-col md:px-0 md:pb-0">
              {settingsItems.filter((item) => !item.electronOnly || isElectron).map((item) => (
                <Button
                  key={item.id}
                  variant="ghost"
                  aria-current={activeTab === item.id ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    'shrink-0 justify-start gap-2 whitespace-nowrap px-3 py-2 text-sm font-medium md:gap-3',
                    activeTab === item.id
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground',
                  )}
                >
                  {item.icon}
                  {t(`tabs.${item.labelKey}`)}
                </Button>
              ))}
            </nav>
          </div>

          <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">
            <h2 className="mb-6 text-lg font-semibold">{activeItem ? t(`tabs.${activeItem.labelKey}`) : ''}</h2>
            {activeTab === 'general' && <GeneralTab />}
            {activeTab === 'appearance' && <AppearanceTab />}
            {activeTab === 'terminal' && <TerminalTab />}
            {activeTab === 'notification' && <NotificationsTab />}
            {activeTab === 'editor' && <EditorTab />}
            {activeTab === 'claude' && <AgentTab />}
            {activeTab === 'cli-profiles' && <CliProfilesSettings />}
            {activeTab === 'auth' && <AuthTab />}
            {activeTab === 'tailscale' && <TailscaleSettings />}
            {activeTab === 'quick-prompts' && <QuickPromptsSettings />}
            {activeTab === 'sidebar-items' && <SidebarItemsSettings />}
            {activeTab === 'system' && <SystemTab />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
