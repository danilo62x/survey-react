import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import KpiCard from '@/components/sv/KpiCard'
import QuestionSummaryCard from '@/components/sv/QuestionSummaryCard'
import ResponseDrawer from '@/components/sv/ResponseDrawer'
import { SourceBadge } from '@/components/sv/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useUiStore } from '@/stores/ui'
import { formatDateTime } from '@/lib/format'
import {
  answerToText,
  averageSeconds,
  buildCsv,
  completionRate,
  contactById,
  downloadCsv,
  formatSeconds,
  ordered,
  responsesOf,
  summarizeSurvey,
  surveyNps,
} from '@/data/query'
import type { Response, ResponseSource } from '@/data/types'

const PAGE_SIZE = 10
const SOURCES: ResponseSource[] = ['link', 'email', 'qr', 'incorporado']

export default function ResultsPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()

  const surveys = useSurveyStore((s) => s.surveys)
  const allResponses = useSurveyStore((s) => s.responses)
  const contacts = useSurveyStore((s) => s.contacts)
  const notify = useUiStore((s) => s.notifySuccess)

  const survey = surveys.find((s) => s.id === Number(id))
  usePageTitle(survey ? `${survey.title} — ${t('results.title')}` : t('results.title'))

  const [tab, setTab] = useState(0)
  const [page, setPage] = useState(1)
  const [source, setSource] = useState<'all' | ResponseSource>('all')
  const [onlyCompleted, setOnlyCompleted] = useState<'all' | 'yes' | 'no'>('all')
  const [term, setTerm] = useState('')
  const [selected, setSelected] = useState<Response | null>(null)

  const responses = useMemo(
    () => (survey ? responsesOf(allResponses, survey.id) : []),
    [allResponses, survey]
  )

  const summaries = useMemo(() => (survey ? summarizeSurvey(survey, responses) : []), [survey, responses])
  const nps = useMemo(() => (survey ? surveyNps(survey, responses) : null), [survey, responses])

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase()
    return responses
      .filter((r) => (source === 'all' ? true : r.source === source))
      .filter((r) =>
        onlyCompleted === 'all' ? true : onlyCompleted === 'yes' ? r.completed : !r.completed
      )
      .filter((r) => {
        if (!needle) return true
        const contact = contactById(contacts, r.contactId)
        const haystack = [
          contact?.name ?? '',
          contact?.email ?? '',
          ...r.answers.map((a) => answerToText(a.value)),
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(needle)
      })
      .sort((a, b) => b.at.localeCompare(a.at))
  }, [responses, source, onlyCompleted, term, contacts])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (!survey) {
    return (
      <EmptyState
        icon="chart"
        title={t('builder.notFoundTitle')}
        description={t('builder.notFoundDesc')}
        action={
          <Link
            to="/app/formularios"
            className="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
          >
            {t('builder.backToForms')}
          </Link>
        }
      />
    )
  }

  const exportCsv = () => {
    const csv = buildCsv(
      survey,
      filtered,
      contacts,
      {
        id: t('results.csv.id'),
        at: t('results.csv.at'),
        duration: t('results.csv.duration'),
        completed: t('results.csv.completed'),
        source: t('results.csv.source'),
        contact: t('results.csv.contact'),
      },
      t('common.yes'),
      t('common.no')
    )
    downloadCsv(`${survey.slug}-respostas.csv`, csv)
    notify(t('results.exported', { count: filtered.length }))
  }

  const summaryTab =
    responses.length === 0 ? (
      <div className="surface-card rounded-2xl border">
        <EmptyState icon="inbox" title={t('results.emptyTitle')} description={t('results.emptyDesc')} />
      </div>
    ) : (
      <div className="flex flex-col gap-5">
        {summaries.map((summary, index) => (
          <QuestionSummaryCard key={summary.question.id} summary={summary} index={index} color={survey.color} />
        ))}
      </div>
    )

  const listTab = (
    <div>
      <FilterBar search={term} onSearch={setTerm} searchPlaceholder={t('results.searchPlaceholder')}>
        <FilterSelect
          label={t('results.source')}
          value={source}
          onChange={(value) => {
            setSource(value as 'all' | ResponseSource)
            setPage(1)
          }}
        >
          <option value="all">{t('common.all')}</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {t(`sources.${s}`)}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          label={t('results.status')}
          value={onlyCompleted}
          onChange={(value) => {
            setOnlyCompleted(value as 'all' | 'yes' | 'no')
            setPage(1)
          }}
        >
          <option value="all">{t('common.all')}</option>
          <option value="yes">{t('results.completed')}</option>
          <option value="no">{t('results.partial')}</option>
        </FilterSelect>
      </FilterBar>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="inbox"
            title={t('results.emptyFilterTitle')}
            description={t('results.emptyFilterDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setTerm('')
                  setSource('all')
                  setOnlyCompleted('all')
                }}
                className="inline-flex h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="surface-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-themed">
                    <th className="px-5 py-3 font-medium text-muted">#</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('results.respondent')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('results.date')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('results.source')}</th>
                    <th className="px-5 py-3 text-right font-medium text-muted">{t('results.duration')}</th>
                    <th className="px-5 py-3 font-medium text-muted">{t('results.status')}</th>
                    <th className="px-5 py-3 text-right font-medium text-muted">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((response) => {
                    const contact = contactById(contacts, response.contactId)
                    return (
                      <tr
                        key={response.id}
                        className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
                      >
                        <td className="px-5 py-3 tabular-nums text-muted">{response.id}</td>
                        <td className="max-w-[16rem] px-5 py-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            {contact ? (
                              <>
                                <Avatar src={contact.avatar} name={contact.name} size="xs" />
                                <span className="min-w-0">
                                  <span className="block truncate text-sm text-heading">{contact.name}</span>
                                  <span className="block truncate text-xs text-muted">{contact.email}</span>
                                </span>
                              </>
                            ) : (
                              <span className="text-muted">{t('results.anonymous')}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted">{formatDateTime(response.at, i18n.language)}</td>
                        <td className="px-5 py-3">
                          <SourceBadge source={response.source} />
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-body">
                          {formatSeconds(response.durationSec)}
                        </td>
                        <td className="px-5 py-3">
                          <Badge color={response.completed ? 'success' : 'warning'} dot>
                            {t(response.completed ? 'results.completed' : 'results.partial')}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelected(response)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            <IconBase name="eye" size={14} />
                            {t('results.view')}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  )

  return (
    <>
      <PageHeader
        title={t('results.title')}
        subtitle={survey.title}
        crumbs={[
          { label: t('appNav.forms'), href: '/app/formularios', icon: 'clipboard-list' },
          { label: survey.title, href: `/app/formularios/${survey.id}` },
          { label: t('results.title') },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/app/formularios/${survey.id}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="edit" size={16} />
              {t('forms.edit')}
            </Link>
            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <IconBase name="download" size={16} />
              {t('results.export')}
            </button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('results.kpi.total')}
          value={responses.length}
          icon="inbox"
          accent="brand"
          hint={t('results.kpi.totalHint', { views: survey.views })}
        />
        <KpiCard
          title={t('results.kpi.completion')}
          value={`${Math.round(completionRate(responses) * 100)}%`}
          icon="check-circle"
          accent="success"
          hint={t('results.kpi.completionHint', { count: responses.filter((r) => r.completed).length })}
        />
        <KpiCard
          title={t('results.kpi.time')}
          value={responses.length ? formatSeconds(averageSeconds(responses)) : '—'}
          icon="clock"
          accent="warning"
          hint={t('results.kpi.timeHint')}
        />
        <KpiCard
          title={t('results.kpi.nps')}
          value={nps ? nps.score : '—'}
          icon="gauge"
          accent="info"
          hint={nps ? t('results.kpi.npsHint', { count: nps.total }) : t('results.kpi.npsNone')}
        />
      </div>

      <div className="mt-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('results.tabs.summary'), icon: 'pie-chart', content: summaryTab },
            { label: t('results.tabs.individual'), icon: 'list', content: listTab },
          ]}
        />
      </div>

      <ResponseDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        survey={survey}
        response={selected}
        contacts={contacts}
      />
    </>
  )
}
