import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { SurveyStatus } from '@/components/sv/StatusPill'
import SurveyCard from '@/components/sv/SurveyCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useUiStore } from '@/stores/ui'
import { formatDate } from '@/lib/format'
import { formatSeconds, surveyStats } from '@/data/query'
import type { FormStatus } from '@/data/types'

const STATUSES: FormStatus[] = ['rascunho', 'publicado', 'encerrado']

export default function FormsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('forms.title'))
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const surveys = useSurveyStore((s) => s.surveys)
  const responses = useSurveyStore((s) => s.responses)
  const templates = useSurveyStore((s) => s.templates)
  const addSurvey = useSurveyStore((s) => s.addSurvey)
  const createFromTemplate = useSurveyStore((s) => s.createFromTemplate)
  const duplicateSurvey = useSurveyStore((s) => s.duplicateSurvey)
  const publishSurvey = useSurveyStore((s) => s.publishSurvey)
  const closeSurvey = useSurveyStore((s) => s.closeSurvey)
  const removeSurvey = useSurveyStore((s) => s.removeSurvey)
  const notify = useUiStore((s) => s.notifySuccess)

  const [term, setTerm] = useState('')
  const [status, setStatus] = useState<'all' | FormStatus>('all')
  const [view, setView] = useState<'table' | 'cards'>('table')
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [templateId, setTemplateId] = useState('')

  useEffect(() => {
    if (params.get('novo') === '1') {
      setCreating(true)
      params.delete('novo')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const stats = useMemo(() => surveyStats(surveys, responses), [surveys, responses])

  const filtered = stats.filter((row) => {
    const matchesTerm = `${row.survey.title} ${row.survey.description}`
      .toLowerCase()
      .includes(term.trim().toLowerCase())
    const matchesStatus = status === 'all' || row.survey.status === status
    return matchesTerm && matchesStatus
  })

  const copyLink = async (slug: string) => {
    const link = `${window.location.origin}/f/${slug}`
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // Sem permissão de área de transferência — o aviso ainda confirma a ação.
    }
    notify(t('forms.linkCopied'))
  }

  const create = () => {
    const name = title.trim()
    if (!name && !templateId) return
    const created = templateId
      ? createFromTemplate(Number(templateId), name)
      : addSurvey(name, t('forms.newDescription'))
    setCreating(false)
    setTitle('')
    setTemplateId('')
    if (created) {
      notify(t('forms.created'))
      navigate(`/app/formularios/${created.id}`)
    }
  }

  const iconButton =
    'flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading'

  return (
    <>
      <PageHeader
        title={t('forms.title')}
        subtitle={t('forms.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('forms.new')}
          </button>
        }
      />

      <FilterBar
        search={term}
        onSearch={setTerm}
        searchPlaceholder={t('forms.searchPlaceholder')}
        action={
          <div className="flex items-center gap-1 rounded-lg border border-themed p-1">
            {(['table', 'cards'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                aria-label={t(mode === 'table' ? 'forms.viewTable' : 'forms.viewCards')}
                title={t(mode === 'table' ? 'forms.viewTable' : 'forms.viewCards')}
                className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                  view === mode ? 'bg-brand-500 text-white' : 'text-muted hover:text-heading'
                }`}
              >
                <IconBase name={mode === 'table' ? 'list' : 'grid'} size={16} />
              </button>
            ))}
          </div>
        }
      >
        <FilterSelect
          label={t('common.status')}
          value={status}
          onChange={(value) => setStatus(value as 'all' | FormStatus)}
        >
          <option value="all">{t('common.all')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`statuses.${s}`)}
            </option>
          ))}
        </FilterSelect>
      </FilterBar>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="clipboard-list"
            title={t('forms.emptyTitle')}
            description={t('forms.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setTerm('')
                  setStatus('all')
                }}
                className="inline-flex h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : view === 'cards' ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row) => (
            <SurveyCard key={row.survey.id} stats={row} />
          ))}
        </div>
      ) : (
        <div className="surface-card overflow-hidden rounded-2xl border">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead>
                <tr className="border-b border-themed">
                  <th className="px-5 py-3 font-medium text-muted">{t('forms.form')}</th>
                  <th className="px-5 py-3 font-medium text-muted">{t('common.status')}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted">{t('forms.responses')}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted">{t('forms.completion')}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted">{t('forms.avgTime')}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted">{t('forms.nps')}</th>
                  <th className="px-5 py-3 font-medium text-muted">{t('forms.lastResponse')}</th>
                  <th className="px-5 py-3 text-right font-medium text-muted">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.survey.id} className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="max-w-xs px-5 py-3">
                      <Link
                        to={`/app/formularios/${row.survey.id}`}
                        className="block truncate font-medium text-heading hover:text-brand-600"
                      >
                        {row.survey.title}
                      </Link>
                      <span className="block truncate text-xs text-muted">/f/{row.survey.slug}</span>
                    </td>
                    <td className="px-5 py-3">
                      <SurveyStatus status={row.survey.status} />
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-body">{row.responses}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-body">
                      {Math.round(row.completionRate * 100)}%
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-body">
                      {row.responses ? formatSeconds(row.averageSeconds) : '—'}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-body">{row.nps === null ? '—' : row.nps}</td>
                    <td className="px-5 py-3 text-muted">
                      {row.lastAt ? formatDate(row.lastAt, i18n.language) : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/app/formularios/${row.survey.id}/respostas`}
                          className={iconButton}
                          title={t('forms.results')}
                          aria-label={t('forms.results')}
                        >
                          <IconBase name="chart" size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyLink(row.survey.slug)}
                          className={iconButton}
                          title={t('forms.copyLink')}
                          aria-label={t('forms.copyLink')}
                        >
                          <IconBase name="link" size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            duplicateSurvey(row.survey.id)
                            notify(t('forms.duplicated'))
                          }}
                          className={iconButton}
                          title={t('forms.duplicate')}
                          aria-label={t('forms.duplicate')}
                        >
                          <IconBase name="copy" size={15} />
                        </button>
                        {row.survey.status === 'publicado' ? (
                          <button
                            type="button"
                            onClick={() => {
                              closeSurvey(row.survey.id)
                              notify(t('forms.closed'))
                            }}
                            className={iconButton}
                            title={t('forms.close')}
                            aria-label={t('forms.close')}
                          >
                            <IconBase name="lock" size={15} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              publishSurvey(row.survey.id)
                              notify(t('forms.published'))
                            }}
                            className={iconButton}
                            title={t('forms.publish')}
                            aria-label={t('forms.publish')}
                          >
                            <IconBase name="rocket" size={15} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setRemoving(row.survey.id)}
                          className={`${iconButton} hover:text-error-500`}
                          title={t('common.remove')}
                          aria-label={t('common.remove')}
                        >
                          <IconBase name="trash" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Novo formulário */}
      <ModalBase
        open={creating}
        onClose={() => setCreating(false)}
        title={t('forms.newTitle')}
        subtitle={t('forms.newSubtitle')}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={create}
              disabled={!title.trim() && !templateId}
              className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              {t('common.create')}
            </button>
          </>
        )}
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="new-title">
              {t('forms.formTitle')}
            </label>
            <input
              id="new-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('forms.formTitlePlaceholder')}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="new-template">
              {t('forms.startFrom')}
            </label>
            <select
              id="new-template"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            >
              <option value="">{t('forms.blank')}</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-muted">{t('forms.startFromHint')}</p>
          </div>
        </div>
      </ModalBase>

      {/* Confirmar exclusão */}
      <ModalBase
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('forms.removeTitle')}
        size="sm"
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (removing !== null) removeSurvey(removing)
                setRemoving(null)
                notify(t('forms.removed'))
              }}
              className="h-10 rounded-lg bg-error-500 px-4 text-sm font-medium text-white transition hover:bg-error-600"
            >
              {t('common.remove')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('forms.removeDesc')}</p>
      </ModalBase>
    </>
  )
}
