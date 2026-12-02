import { useMemo, useState, memo } from 'react';
import { useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Activity, DollarSign, CalendarDays, TrendingUp } from 'lucide-react';
import dayjs from 'dayjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import type { IOverviewResponse } from '@/types/stats';
import { formatNumberWithComma, formatCostWithComma, formatDate, formatAxisTick, getChangeRate } from '@/components/features/stats/stats-utils';

interface IOverviewSectionProps {
  data: IOverviewResponse;
}

type TSeriesKey = 'claudeMessages' | 'codexMessages' | 'agyMessages';

const SERIES_META: Array<{ key: TSeriesKey; color: string }> = [
  { key: 'claudeMessages', color: 'var(--ui-purple)' },
  { key: 'codexMessages', color: 'var(--ui-teal)' },
  { key: 'agyMessages', color: 'var(--ui-blue)' },
];

const OverviewSection = ({ data }: IOverviewSectionProps) => {
  const t = useTranslations('stats');
  const [hiddenSeries, setHiddenSeries] = useState<Set<TSeriesKey>>(new Set());

  const toggleSeries = (key: TSeriesKey) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else if (next.size < SERIES_META.length - 1) {
        next.add(key);
      }
      return next;
    });
  };

  const chartConfig: ChartConfig = {
    claudeMessages: { label: t('aggregatedClaudeLabel'), color: 'var(--ui-purple)' },
    codexMessages: { label: t('aggregatedCodexLabel'), color: 'var(--ui-teal)' },
    agyMessages: { label: t('aggregatedAgyLabel'), color: 'var(--ui-blue)' },
  };

  const chartData = useMemo(() => {
    return data.dailyActivity
      .slice(-30)
      .map((d) => ({
        date: d.date,
        claudeMessages: d.claudeMessageCount ?? d.messageCount,
        codexMessages: d.codexMessageCount ?? 0,
        agyMessages: d.agyMessageCount ?? 0,
      }));
  }, [data.dailyActivity]);

  const sessionChange = getChangeRate(data.totalSessions, data.previousSessions);
  const costChange = getChangeRate(data.totalCost, data.previousCost);

  const cards = [
    { label: t('totalSessions'), value: formatNumberWithComma(data.totalSessions), icon: Activity, iconTone: 'bg-brand/12 text-brand', change: sessionChange },
    { label: t('totalCost'), value: formatCostWithComma(data.totalCost), icon: DollarSign, iconTone: 'bg-ui-purple/12 text-ui-purple', change: costChange },
    { label: t('todayCost'), value: formatCostWithComma(data.todayCost), icon: CalendarDays, iconTone: 'bg-ui-teal/12 text-ui-teal', change: null },
    { label: t('thisMonthCost'), value: formatCostWithComma(data.thisMonthCost), icon: TrendingUp, iconTone: 'bg-ui-blue/12 text-ui-blue', change: null },
  ];

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} size="sm">
            <CardContent className="flex items-center gap-3">
              <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', card.iconTone)}>
                <card.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">{card.label}</p>
                <p className="text-2xl font-semibold tabular-nums">{card.value}</p>
                {card.change && (
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-1.5 py-px font-medium tabular-nums',
                        card.change.startsWith('+')
                          ? 'bg-ui-teal/15 text-ui-teal'
                          : 'bg-ui-coral/15 text-ui-coral',
                      )}
                    >
                      {card.change}
                    </span>
                    <span className="truncate">{t('vsPreviousPeriod')}</span>
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted-foreground/75">{t('apiCostDisclaimer')}</p>

      {chartData.length > 0 && (
        <Card size="sm">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dailyActivityTrend')}</CardTitle>
            <div className="flex flex-wrap items-center gap-1.5">
              {SERIES_META.map((series) => {
                const active = !hiddenSeries.has(series.key);
                const label = chartConfig[series.key]?.label;
                return (
                  <button
                    key={series.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSeries(series.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-opacity',
                      active
                        ? 'border-border/70 bg-muted/50 text-foreground'
                        : 'border-border/40 bg-transparent text-muted-foreground opacity-50',
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: series.color }}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-48 w-full">
              <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatDate}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatAxisTick}
                  width={48}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  labelFormatter={(v) => dayjs(v).format('YYYY-MM-DD')}
                />
                {!hiddenSeries.has('claudeMessages') && (
                  <Bar
                    dataKey="claudeMessages"
                    stackId="messages"
                    fill="var(--ui-purple)"
                    radius={0}
                  />
                )}
                {!hiddenSeries.has('codexMessages') && (
                  <Bar
                    dataKey="codexMessages"
                    stackId="messages"
                    fill="var(--ui-teal)"
                    radius={0}
                  />
                )}
                {!hiddenSeries.has('agyMessages') && (
                  <Bar
                    dataKey="agyMessages"
                    stackId="messages"
                    fill="var(--ui-blue)"
                    radius={[2, 2, 0, 0]}
                  />
                )}
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </section>
  );
};

export default memo(OverviewSection);
