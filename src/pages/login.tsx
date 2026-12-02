import { useTranslations } from 'next-intl';
import type { GetServerSideProps } from 'next';
import { LoginForm } from '@/components/features/login/login-form';
import OnboardingWizard from '@/components/features/login/onboarding-wizard';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { loadMessagesServer } from '@/lib/load-messages';

type TMode = 'loading' | 'onboarding' | 'login' | 'initLogin';

const LoginPage = () => {
  const t = useTranslations('login');
  const [mode, setMode] = useState<TMode>('loading');
  const [hostEnvLocked, setHostEnvLocked] = useState(false);

  useEffect(() => {
    const checkSetup = async () => {
      try {
        const res = await fetch('/api/auth/setup');
        const { needsSetup, requiresAuth, hostEnvLocked } = await res.json();
        setHostEnvLocked(!!hostEnvLocked);
        if (needsSetup) {
          setMode(requiresAuth ? 'initLogin' : 'onboarding');
        } else {
          setMode('login');
        }
      } catch {
        setMode('login');
      }
    };
    checkSetup();
  }, []);

  const isOnboarding = mode === 'onboarding' || mode === 'initLogin';

  return (
    <>
      <Head>
        <title>{isOnboarding ? t('setupTitle') : t('pageTitle')}</title>
      </Head>
      <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background p-6">
        <div
          className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(circle at 22% 24%, color-mix(in oklab, var(--brand) 18%, transparent), transparent 48%), radial-gradient(circle at 80% 78%, color-mix(in oklab, var(--ui-blue) 16%, transparent), transparent 48%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
          aria-hidden="true"
        />
        <div className={isOnboarding ? 'relative z-10 w-full max-w-md' : 'relative z-10 w-full max-w-sm'}>
          <div className="rounded-2xl border border-border/70 bg-card/85 p-7 shadow-2xl backdrop-blur-md">
            {mode === 'loading' && (
              <div className="flex justify-center py-16">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
              </div>
            )}
            {mode === 'initLogin' && <LoginForm onSuccess={() => setMode('onboarding')} />}
            {mode === 'onboarding' && <OnboardingWizard onComplete={() => setMode('login')} hostEnvLocked={hostEnvLocked} />}
            {mode === 'login' && <LoginForm />}
          </div>
        </div>
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const messages = await loadMessagesServer();
  const isElectron = /Electron/i.test(context.req.headers['user-agent'] ?? '');
  return { props: { messages, isElectron } };
};

export default LoginPage;
