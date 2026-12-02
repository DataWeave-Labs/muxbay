import { useTranslations } from 'next-intl';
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
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
}

const TabCloseConfirmDialog = ({
  open,
  tabName,
  onOpenChange,
  onConfirm,
}: ITabCloseConfirmDialogProps) => {
  const t = useTranslations('terminal');
  const tc = useTranslations('common');

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('closeTabLabel')}</AlertDialogTitle>
          <AlertDialogDescription>
            {tabName ? t('closeTabConfirm', { name: tabName }) : t('closeTabConfirmUnnamed')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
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
