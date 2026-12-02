import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ITabCloseConfirmDialogProps {
  open: boolean;
  tabName: string;
  canDetach?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  onDetach?: () => void | Promise<void>;
}

const TabCloseConfirmDialog = ({
  open,
  tabName,
  canDetach = false,
  onOpenChange,
  onConfirm,
  onDetach,
}: ITabCloseConfirmDialogProps) => {
  const t = useTranslations('terminal');
  const tc = useTranslations('common');

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={canDetach ? 'sm:max-w-md' : 'sm:max-w-sm'}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('closeTabLabel')}</AlertDialogTitle>
          <AlertDialogDescription>
            {tabName ? t('closeTabConfirm', { name: tabName }) : t('closeTabConfirmUnnamed')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-wrap gap-2">
          <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
          {canDetach && onDetach && (
            <Button
              type="button"
              variant="outline"
              onClick={() => void onDetach()}
            >
              {t('detachTab')}
            </Button>
          )}
          <AlertDialogAction
            className="bg-ui-red hover:bg-ui-red/80"
            onClick={() => void onConfirm()}
          >
            {tc('close')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default TabCloseConfirmDialog;
