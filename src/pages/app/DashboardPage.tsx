import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/sv/KpiCard'
import { SourceBadge, SurveyStatus } from '@/components/sv/StatusPill'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { formatDateTime, formatNumber } from '@/lib/format'
import {
  averageSeconds,
  completionRate,
  contactById,
  formatSeconds,
  latestResponses,
  npsFrom,
  ordered,
  responsesPerDay,
  responsesThisMonth,
  sourceBreakdown,
  surveyById,
  topSurveys,
} from '@/data/query'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.dashboard'))

  const surveys = useSurveyStore((s) => s.surveys)
  const responses = useSurveyStore((s) => s.responses)
  const contacts = useSurveyStore((s) => s.contacts)

  const month = responsesThisMonth(responses)
  const rate = completionRate(responses)
  const avg = averageSeconds(responses)

  const nps = useMemo(() => {
    const values: number[] = []
    for (const survey of surveys) {
      const question = ordered(survey.questions).find((q) => q.type === 'nps')
      if (!question) continue
      for (const response of responses) {
        if (response.surveyId !== survey.id) continue
        const answer = response.answers.find((a) => a.questionId === question.id)
        if (typeof answer?.value === 'number') values.push(answer.value)
      }
    }
    return npsFrom(values)
  }, [surveys, responses])

  const series = useMemo(() => responsesPerDay(responses, 30), [responses])
  const top = useMemo(() => topSurveys(surveys, responses, 5), [surveys, responses])
  const latest = useMemo(() => latestResponses(responses, 6), [responses])
  const sources = useMemo(() => sourceBreakdown(responses), [responses])

  const dayLabel = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`)
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
  }

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={
          <Link
            to="/app/formularios?novo=1"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('forms.new')}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('dashboard.kpi.month')}
          value={formatNumber(month, i18n.language)}
          icon="inbox"
          accent="brand"
          hint={t('dashboard.kpi.monthHint', { total: responses.length })}
        />
        <KpiCard
          title={t('dashboard.kpi.completion')}
          value={`${Math.round(rate * 100)}%`}
          icon="check-circle"
          accent="success"
          hint={t('dashboard.kpi.completionHint')}
        />
        <KpiCard
          title={t('dashboard.kpi.time')}
          value={formatSeconds(avg)}
          icon="clock"
          accent="warning"
          hint={t('dashboard.kpi.timeHint')}
        />
        <KpiCard
          title={t('dashboard.kpi.nps')}
          value={nps.total ? nps.score : '—'}
          icon="gauge"
          accent="info"
          hint={t('dashboard.kpi.npsHint', { count: nps.total })}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.charts.perDay')}</h2>
            <span className="text-xs text-muted">{t('dashboard.charts.lastDays', { count: 30 })}</span>
          </div>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[{ name: t('dashboard.charts.responsesSeries'), data: series.map((p) => p.value) }]}
              options={{
                xaxis: { categories: series.map((p) => dayLabel(p.label)), tickAmount: 8 },
                yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
                fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
              }}
            />
          </div>
        </div>

        <div className="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.sources')}</h2>
          <p className="mt-1 text-xs text-muted">{t('dashboard.sourcesHint')}</p>
          <ul className="mt-5 flex flex-col gap-4">
            {sources.map((slice) => (
              <li key={slice.label} className="min-w-0">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate text-body">{t(`sources.${slice.label}`)}</span>
                  <span className="shrink-0 tabular-nums text-muted">{slice.percent}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${slice.percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.topForms')}</h2>
            <Link to="/app/formularios" className="text-sm font-medium text-brand-600 dark:text-brand-400">
              {t('common.viewAll')}
            </Link>
          </div>
          {top.length === 0 ? (
            <EmptyState icon="clipboard-list" title={t('dashboard.emptyTitle')} description={t('dashboard.emptyDesc')} />
          ) : (
            <ul className="mt-5 flex flex-col gap-4">
              {top.map((row) => (
                <li key={row.survey.id} className="flex min-w-0 items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/app/formularios/${row.survey.id}/respostas`}
                      className="block truncate text-sm font-medium text-heading hover:text-brand-600"
                    >
                      {row.survey.title}
                    </Link>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(row.responses / Math.max(1, top[0].responses)) * 100}%`,
                          backgroundColor: row.survey.color,
                        }}
                      />
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-heading">{row.responses}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.latest')}</h2>
          {latest.length === 0 ? (
            <EmptyState icon="inbox" title={t('dashboard.emptyTitle')} description={t('dashboard.emptyDesc')} />
          ) : (
            <ul className="mt-5 flex flex-col gap-4">
              {latest.map((response) => {
                const survey = surveyById(surveys, response.surveyId)
                const contact = contactById(contacts, response.contactId)
                return (
                  <li key={response.id} className="flex min-w-0 items-start gap-3">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800">
                      <IconBase name="inbox" size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{survey?.title ?? '—'}</p>
                      <p className="truncate text-xs text-muted">
                        {contact ? contact.name : t('results.anonymous')} ·{' '}
                        {formatDateTime(response.at, i18n.language)}
                      </p>
                    </div>
                    <div className="hidden shrink-0 sm:block">
                      <SourceBadge source={response.source} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="surface-card mt-6 min-w-0 rounded-2xl border p-5 shadow-theme-sm md:p-6">
        <h2 className="text-base font-semibold text-heading">{t('dashboard.statusTitle')}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {surveys.map((survey) => (
            <Link
              key={survey.id}
              to={`/app/formularios/${survey.id}`}
              className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-themed px-4 py-3 transition hover:border-brand-300"
            >
              <span className="min-w-0 truncate text-sm font-medium text-body">{survey.title}</span>
              <span className="shrink-0">
                <SurveyStatus status={survey.status} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
