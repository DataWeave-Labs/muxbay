import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Dices } from 'lucide-react';
import isElectron from '@/hooks/use-is-electron';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import useConfigStore from '@/hooks/use-config-store';

const randomHex = (length: number): string => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, length);
};

const AuthTab = () => {
  const t = useTranslations('settings.auth');
  const tc = useTranslations('common');
  const hasAuthPassword = useConfigStore((state) => state.hasAuthPassword);
  const changePassword = useConfigStore((state) => state.changePassword);
  const [localPassword, setLocalPassword] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);

  const hasStoredPassword = hasAuthPassword;
  const isDirty = passwordTouched && localPassword.trim().length >= 4;

  const handlePasswordChange = (value: string) => {
    setLocalPassword(value);
    setPasswordTouched(true);
  };

  const handleSave = () => {
    changePassword(localPassword.trim());
    setLocalPassword('');
    setPasswordTouched(false);
    toast.success(t('savedRestart', { action: isElectron ? t('restartAppAction') : t('restartServerAction') }));
  };

  return (
    <div className="space-y-6">
      <Field>
        <FieldLabel htmlFor="auth-password">{t('changePassword')}</FieldLabel>
        <FieldDescription>
          {t('changePasswordDescription')}
        </FieldDescription>
        <div className="flex gap-2">
          <Input
            id="auth-password"
            placeholder={hasStoredPassword ? t('newPasswordPlaceholder') : t('passwordPlaceholder')}
            value={localPassword}
            onChange={(e) => handlePasswordChange(e.target.value)}
          />
          <Button variant="outline" size="icon" className="shrink-0" aria-label={t('changePassword')} onClick={() => handlePasswordChange(randomHex(8))}>
            <Dices className="h-4 w-4" />
          </Button>
        </div>
      </Field>

      <FieldDescription>
        {t('resetHint', { action: isElectron ? t('restartApp') : t('restartServer') })}
      </FieldDescription>

      <div className="flex justify-end">
        <Button disabled={!isDirty} onClick={handleSave}>
          {tc('save')}
        </Button>
      </div>
    </div>
  );
};

export default AuthTab;
