import { useTranslations } from 'next-intl';
import { MessageSquare, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ISessionEmptyViewProps {
  onClose?: () => void;
  onNewSession?: () => void;
}

const SessionEmptyView = ({ onClose, onNewSession }: ISessionEmptyViewProps) => {
  const t = useTranslations('session.empty');

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-4 px-6 text-muted-foreground">
      {onClose && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-7 w-7 p-0 text-muted-foreground"
          onClick={onClose}
          aria-label={t('closeLabel')}
        >
          <X size={14} />
        </Button>
      )}
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20">
        <MessageSquare size={22} />
      </div>
      <div className="max-w-xs text-center">
        <p className="text-sm font-medium text-foreground">{t('noSession')}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {t('startNewSession', { br: '\n' }).split('\n').map((line, i) => (
            <span key={i}>{i > 0 && <br />}{line}</span>
          ))}
        </p>
      </div>
      <div className="flex gap-2">
        {onNewSession && (
          <Button
            variant="outline"
            size="sm"
            onClick={onNewSession}
          >
            <Plus size={14} />
            {t('newConversation')}
          </Button>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            {t('close')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SessionEmptyView;
