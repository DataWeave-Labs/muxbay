import Head from 'next/head';
import type { GetServerSideProps } from 'next';
import dynamic from 'next/dynamic';
import { useTranslations, useLocale } from 'next-intl';
import { BarChart3, AlertCircle, RefreshCw } from 'lucide-react';
import Spinner from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import useBrowserTitle from '@/hooks/use-browser-title';
import { getPageShellWithTitlebarLayout } from '@/components/layout/page-shell';
import useStats from '@/hooks/use-stats';
import PeriodFilter from '@/components/features/stats/period-filter';
import SectionErrorBoundary from '@/components/features/stats/section-error-boundary';
import SectionSkeleton from '@/components/features/stats/section-skeleton';

const OverviewSection = dynamic(() => import('@/components/features/stats/overview-section'));
const TokenSection = dynamic(() => import('@/components/features/stats/token-section'));
const ActivitySection = dynamic(() => import('@/components/features/stats/activity-section'));
const ProjectSection = dynamic(() => import('@/components/features/stats/project-section'));
const SessionSection = dynamic(() => import('@/components/features/stats/session-section'));
const UptimeSection = dynamic(() => import('@/components/features/stats/uptime-section'));
const AggregatedSection = dynamic(() => import('@/components/features/stats/aggregated-section'));

const SectionError = ({ onRetry, message }: { onRetry: () => void; message: string }) => {
  const t = useTranslations('common');
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-card py-12 ring-1 ring-foreground/10">
      <AlertCircle className="h-5 w-5 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="mr-1.5 h-3 w-3" />
        {t('retry')}
      </Button>
    </div>
  );
};

const StatsPage = () => {
  const t = useTranslations('stats');
  const locale = useLocale();

  useBrowserTitle(t('title'));

  const {
    period,
    setPeriod,
    overview,
    allOverview,
    projects,
    sessions,
    facets,
    history,
    overviewLoading,
    allOverviewLoading,
    projectsLoading,
    sessionsLoading,
    facetsLoading,
    historyLoading,
    overviewError,
    allOverviewError,
    projectsError,
    sessionsError,
    uptime,
    uptimeLoading,
    aggregated,
    aggregatedLoading,
    aggregatedError,
    refetch,
    initializing,
    fileCount,
  } = useStats();


  const navAnchors = [
    { id: 'stats-overview', label: t('overview') },
    { id: 'stats-tokens', label: t('token') },
    { id: 'stats-uptime', label: t('uptime') },
    { id: 'stats-activity', label: t('activityPattern') },
    { id: 'stats-projects', label: t('project') },
    { id: 'stats-sessions', label: t('session') },
  ];

  const content = (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-content flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-brand" />
            <h1 className="text-base font-semibold">{t('title')}</h1>
          </div>
          <div className="overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            <PeriodFilter value={period} onChange={setPeriod} />
          </div>
        </div>
        <nav
          aria-label={t('title')}
          className="mx-auto flex max-w-content items-center gap-1 overflow-x-auto px-4 pb-2"
          style={{ scrollbarWidth: 'none' }}
        >
          {navAnchors.map((anchor) => (
            <a
              key={anchor.id}
              href={`#${anchor.id}`}
              className="shrink-0 rounded-full border border-border/50 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:bg-accent hover:text-foreground"
            >
              {anchor.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto max-w-content px-4 py-6">
        {overviewLoading && fileCount > 0 && (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-card px-5 py-4 ring-1 ring-foreground/10">
            <Spinner className="h-3 w-3 text-brand" />
            <div>
              <p className="text-sm font-medium">
                {initializing ? t('collectingInitial') : t('collectingToday')}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('analyzingSessions', { count: fileCount.toLocaleString() })}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-8">
          <section id="stats-overview" className="scroll-mt-24 space-y-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">{t('overview')}</h2>
              {overview?.computedAt && (
                <span className="text-xs text-muted-foreground/60">
                  {t('asOf', { date: new Date(overview.computedAt).toLocaleString(locale, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) })}
                </span>
              )}
            </div>
            <SectionErrorBoundary sectionName={t('overview')}>
              {overviewLoading ? (
                <SectionSkeleton cardCount={4} hasChart />
              ) : overviewError ? (
                <SectionError onRetry={refetch} message={t('dataLoadError')} />
              ) : overview ? (
                <OverviewSection data={overview} />
              ) : null}
            </SectionErrorBoundary>
          </section>

          <SectionErrorBoundary sectionName={t('aggregatedTitle')}>
            {aggregatedLoading ? (
              <SectionSkeleton cardCount={2} hasChart />
            ) : aggregatedError ? (
              <SectionError onRetry={refetch} message={t('dataLoadError')} />
            ) : aggregated ? (
              <AggregatedSection data={aggregated} />
            ) : null}
          </SectionErrorBoundary>

          <div id="stats-tokens" className="scroll-mt-24">
            <SectionErrorBoundary sectionName={t('token')}>
              {overviewLoading ? (
                <SectionSkeleton hasChart />
              ) : overviewError ? (
                <SectionError onRetry={refetch} message={t('dataLoadError')} />
              ) : overview ? (
                <TokenSection data={overview} />
              ) : null}
            </SectionErrorBoundary>
          </div>

          <div id="stats-uptime" className="scroll-mt-24">
            <SectionErrorBoundary sectionName={t('uptime')}>
              {uptimeLoading ? (
                <SectionSkeleton cardCount={4} hasChart />
              ) : uptime ? (
                <UptimeSection data={uptime} />
              ) : null}
            </SectionErrorBoundary>
          </div>

          <div id="stats-activity" className="scroll-mt-24">
            <SectionErrorBoundary sectionName={t('activityPattern')}>
              {allOverviewLoading ? (
                <SectionSkeleton hasChart />
              ) : allOverviewError ? (
                <SectionError onRetry={refetch} message={t('dataLoadError')} />
              ) : allOverview ? (
                <ActivitySection data={allOverview} />
              ) : null}
            </SectionErrorBoundary>
          </div>

          <div id="stats-projects" className="scroll-mt-24">
            <SectionErrorBoundary sectionName={t('project')}>
              {projectsLoading ? (
                <SectionSkeleton hasChart />
              ) : projectsError ? (
                <SectionError onRetry={refetch} message={t('dataLoadError')} />
              ) : projects ? (
                <ProjectSection data={projects} />
              ) : null}
            </SectionErrorBoundary>
          </div>

          <div id="stats-sessions" className="scroll-mt-24">
            <SectionErrorBoundary sectionName={t('session')}>
              {sessionsLoading ? (
                <SectionSkeleton cardCount={3} hasChart />
              ) : sessionsError ? (
                <SectionError onRetry={refetch} message={t('dataLoadError')} />
              ) : sessions ? (
                <SessionSection
                  sessions={sessions}
                  facets={facets}
                  history={history}
                  facetsLoading={facetsLoading}
                  historyLoading={historyLoading}
                  totalToolCalls={overview?.totalToolCalls ?? 0}
                />
              ) : null}
            </SectionErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Head>
        <title>{t('pageTitle')}</title>
      </Head>
      {content}
    </>
  );
};

StatsPage.getLayout = getPageShellWithTitlebarLayout;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { requireAuth } = await import('@/lib/require-auth');
  const { loadMessagesServer } = await import('@/lib/load-messages');
  return requireAuth(context, async () => {
    const messages = await loadMessagesServer();
    return { props: { messages } };
  });
};

export default StatsPage;
