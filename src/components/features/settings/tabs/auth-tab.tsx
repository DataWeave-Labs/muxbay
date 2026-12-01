import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Dices } from 'lucide-react';
import isElectron from '@/hooks/use-is-electron';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import useConfigStore from '@/hooks/use-config-store';

const MIN_PASSWORD_LENGTH = 8;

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
  const [localCurrentPassword, setLocalCurrentPassword] = useState('');
  const [localPassword, setLocalPassword] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const hasStoredPassword = hasAuthPassword;
  const isDirty =
    passwordTouched &&
    localPassword.trim().length >= MIN_PASSWORD_LENGTH &&
    (!hasStoredPassword || localCurrentPassword.length > 0);

  const handlePasswordChange = (value: string) => {
    setLocalPassword(value);
    setPasswordTouched(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await changePassword(
        localPassword.trim(),
        hasStoredPassword ? localCurrentPassword : undefined,
      );
      if (!result.ok) {
        if (result.error === 'Current password is incorrect.') {
          toast.error(t('currentPasswordIncorrect'));
        } else if (result.error === 'Current password is required.') {
          toast.error(t('currentPasswordRequired'));
        } else {
          toast.error(result.error || tc('error'));
        }
        return;
      }
      setLocalCurrentPassword('');
      setLocalPassword('');
      setPasswordTouched(false);
      toast.success(t('savedRestart', { action: isElectron ? t('restartAppAction') : t('restartServerAction') }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {hasStoredPassword && (
        <Field>
          <FieldLabel htmlFor="auth-current-password">{t('currentPassword')}</FieldLabel>
          <Input
            id="auth-current-password"
            type="password"
            autoComplete="current-password"
            placeholder={t('currentPasswordPlaceholder')}
            value={localCurrentPassword}
            onChange={(e) => setLocalCurrentPassword(e.target.value)}
          />
        </Field>
      )}

      <Field>
        <FieldLabel htmlFor="auth-password">{t('changePassword')}</FieldLabel>
        <FieldDescription>
          {t('changePasswordDescription')}
        </FieldDescription>
        <div className="flex gap-2">
          <Input
            id="auth-password"
            type="password"
            autoComplete="new-password"
            placeholder={hasStoredPassword ? t('newPasswordPlaceholder') : t('passwordPlaceholder')}
            value={localPassword}
            onChange={(e) => handlePasswordChange(e.target.value)}
          />
          <Button variant="outline" size="icon" className="shrink-0" aria-label={t('changePassword')} onClick={() => handlePasswordChange(randomHex(16))}>
            <Dices className="h-4 w-4" />
          </Button>
        </div>
      </Field>

      <FieldDescription>
        {t('resetHint', { action: isElectron ? t('restartApp') : t('restartServer') })}
      </FieldDescription>

      <div className="flex justify-end">
        <Button disabled={!isDirty || saving} onClick={handleSave}>
          {tc('save')}
        </Button>
      </div>
    </div>
  );
};

export default AuthTab;
