import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import Tabs from '@/components/ui/Tabs'
import { SurveyStatus } from '@/components/sv/StatusPill'
import QuestionList from '@/components/sv/QuestionList'
import QuestionEditor from '@/components/sv/QuestionEditor'
import LogicRuleRow from '@/components/sv/LogicRuleRow'
import QuestionRenderer from '@/components/sv/QuestionRenderer'
import ProgressBar from '@/components/sv/ProgressBar'
import ShareBox from '@/components/sv/ShareBox'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useUiStore } from '@/stores/ui'
import { conditionalIds, ordered } from '@/data/query'
import { svImage } from '@/data/mock'
import { QUESTION_COLOR, QUESTION_ICON, QUESTION_TYPES } from '@/lib/questionTypes'
import type { AnswerValue, QuestionType } from '@/data/types'

const COLORS = ['#465fff', '#12b76a', '#f79009', '#f04438', '#0ba5ec', '#7592ff', '#2a31d8', '#039855']
const COVERS = ['atendimento', 'mercado', 'evento', 'time', 'conceito', 'workshop']

export default function BuilderPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()

  const surveys = useSurveyStore((s) => s.surveys)
  const updateSurvey = useSurveyStore((s) => s.updateSurvey)
  const addQuestion = useSurveyStore((s) => s.addQuestion)
  const updateQuestion = useSurveyStore((s) => s.updateQuestion)
  const removeQuestion = useSurveyStore((s) => s.removeQuestion)
  const moveQuestion = useSurveyStore((s) => s.moveQuestion)
  const duplicateQuestion = useSurveyStore((s) => s.duplicateQuestion)
  const addRule = useSurveyStore((s) => s.addRule)
  const updateRule = useSurveyStore((s) => s.updateRule)
  const removeRule = useSurveyStore((s) => s.removeRule)
  const publishSurvey = useSurveyStore((s) => s.publishSurvey)
  const closeSurvey = useSurveyStore((s) => s.closeSurvey)
  const notify = useUiStore((s) => s.notifySuccess)

  const survey = surveys.find((s) => s.id === Number(id))
  usePageTitle(survey?.title ?? t('builder.title'))

  const [tab, setTab] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [previewValue, setPreviewValue] = useState<AnswerValue | undefined>(undefined)

  const questions = useMemo(() => (survey ? ordered(survey.questions) : []), [survey])

  useEffect(() => {
    if (!survey) return
    if (!selectedId || !survey.questions.some((q) => q.id === selectedId)) {
      setSelectedId(questions[0]?.id ?? null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [survey?.id, questions.length])

  useEffect(() => {
    setPreviewValue(undefined)
  }, [selectedId])

  if (!survey) {
    return (
      <EmptyState
        icon="clipboard-list"
        title={t('builder.notFoundTitle')}
        description={t('builder.notFoundDesc')}
        action={
          <Link to="/app/formularios" className="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
            {t('builder.backToForms')}
          </Link>
        }
      />
    )
  }

  const selected = questions.find((q) => q.id === selectedId) ?? null
  const conditional = conditionalIds(survey.logic)

  const addOfType = (type: QuestionType) => {
    const created = addQuestion(survey.id, type)
    setAdding(false)
    if (created) {
      setSelectedId(created.id)
      notify(t('builder.questionAdded'))
    }
  }

  const questionsTab = (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="min-w-0 xl:col-span-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-heading">
            {t('builder.questionsCount', { count: questions.length })}
          </h2>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name={adding ? 'x' : 'plus'} size={14} />
            {t(adding ? 'common.close' : 'builder.addQuestion')}
          </button>
        </div>

        {adding && (
          <div className="surface-card mt-4 grid gap-2 rounded-2xl border p-4 sm:grid-cols-2">
            {QUESTION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addOfType(type)}
                className="flex min-w-0 items-center gap-2.5 rounded-xl border border-themed px-3 py-2.5 text-left transition hover:border-brand-300"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: QUESTION_COLOR[type] }}
                >
                  <IconBase name={QUESTION_ICON[type]} size={15} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-heading">{t(`questionTypes.${type}`)}</span>
                  <span className="block truncate text-[11px] text-muted">{t(`questionTypeHints.${type}`)}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 text-xs text-muted">
          <IconBase name="grip" size={14} className="mt-0.5 shrink-0" />
          <span>{t('builder.dragHint')}</span>
        </p>

        <div className="mt-3">
          {questions.length === 0 ? (
            <div className="surface-card rounded-2xl border">
              <EmptyState
                icon="clipboard-list"
                title={t('builder.emptyTitle')}
                description={t('builder.emptyDesc')}
                action={
                  <button
                    type="button"
                    onClick={() => setAdding(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
                  >
                    <IconBase name="plus" size={16} />
                    {t('builder.addQuestion')}
                  </button>
                }
              />
            </div>
          ) : (
            <QuestionList
              questions={questions}
              selectedId={selectedId}
              conditional={conditional}
              onSelect={setSelectedId}
              onMove={(from, to) => moveQuestion(survey.id, from, to)}
              onRemove={(qid) => {
                removeQuestion(survey.id, qid)
                notify(t('builder.questionRemoved'))
              }}
              onDuplicate={(qid) => {
                duplicateQuestion(survey.id, qid)
                notify(t('builder.questionDuplicated'))
              }}
            />
          )}
        </div>
      </div>

      <div className="min-w-0 xl:col-span-7">
        {selected ? (
          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <div className="surface-card min-w-0 rounded-2xl border p-5 md:p-6">
              <h2 className="mb-5 text-base font-semibold text-heading">{t('builder.editorTitle')}</h2>
              <QuestionEditor
                question={selected}
                onChange={(patch) => updateQuestion(survey.id, selected.id, patch)}
                onRemove={() => {
                  removeQuestion(survey.id, selected.id)
                  notify(t('builder.questionRemoved'))
                }}
              />
            </div>

            <div className="min-w-0">
              <div className="surface-card min-w-0 rounded-2xl border p-5 md:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-heading">{t('builder.previewTitle')}</h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 text-[11px] font-medium text-success-700 dark:bg-success-500/15 dark:text-success-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
                    {t('builder.previewLive')}
                  </span>
                </div>

                <div className="mb-6">
                  <ProgressBar
                    current={questions.findIndex((q) => q.id === selected.id) + 1}
                    total={questions.length}
                    percent={Math.round(
                      (questions.findIndex((q) => q.id === selected.id) / Math.max(1, questions.length)) * 100
                    )}
                    color={survey.color}
                  />
                </div>

                <QuestionRenderer
                  question={selected}
                  value={previewValue}
                  onChange={setPreviewValue}
                  color={survey.color}
                />

                <p className="mt-6 border-t border-themed pt-4 text-xs text-muted">{t('builder.previewHint')}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="surface-card rounded-2xl border">
            <EmptyState icon="edit" title={t('builder.selectTitle')} description={t('builder.selectDesc')} />
          </div>
        )}
      </div>
    </div>
  )

  const logicTab = (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-heading">{t('logic.title')}</h2>
          <p className="mt-1 text-sm text-muted">{t('logic.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => addRule(survey.id)}
          disabled={questions.length < 2}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          <IconBase name="plus" size={16} />
          {t('logic.addRule')}
        </button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {(['pular-para', 'mostrar', 'esconder'] as const).map((action) => (
          <div key={action} className="rounded-xl border border-dashed border-themed p-4">
            <p className="text-sm font-medium text-heading">{t(`logic.actions.${action}`)}</p>
            <p className="mt-1 text-xs text-muted">{t(`logic.actionHints.${action}`)}</p>
          </div>
        ))}
      </div>

      {survey.logic.length === 0 ? (
        <div className="surface-card mt-6 rounded-2xl border">
          <EmptyState icon="git-branch" title={t('logic.emptyTitle')} description={t('logic.emptyDesc')} />
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {survey.logic.map((rule) => (
            <LogicRuleRow
              key={rule.id}
              rule={rule}
              questions={questions}
              onChange={(patch) => updateRule(survey.id, rule.id, patch)}
              onRemove={() => {
                removeRule(survey.id, rule.id)
                notify(t('logic.ruleRemoved'))
              }}
            />
          ))}
        </ul>
      )}
    </div>
  )

  const appearanceTab = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="surface-card min-w-0 rounded-2xl border p-5 md:p-6 lg:col-span-2">
        <h2 className="text-base font-semibold text-heading">{t('appearance.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('appearance.subtitle')}</p>

        <div className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="s-title">
              {t('appearance.formTitle')}
            </label>
            <input
              id="s-title"
              value={survey.title}
              onChange={(e) => updateSurvey(survey.id, { title: e.target.value })}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="s-desc">
              {t('appearance.description')}
            </label>
            <textarea
              id="s-desc"
              rows={3}
              value={survey.description}
              onChange={(e) => updateSurvey(survey.id, { description: e.target.value })}
              className="focus-ring w-full resize-y rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            />
          </div>

          <div>
            <p className="mb-2 block text-sm font-medium text-heading">{t('appearance.color')}</p>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={color}
                  onClick={() => updateSurvey(survey.id, { color })}
                  className={`h-9 w-9 rounded-full border-2 transition ${
                    survey.color === color ? 'border-heading scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={survey.color}
                onChange={(e) => updateSurvey(survey.id, { color: e.target.value })}
                aria-label={t('appearance.customColor')}
                className="h-9 w-12"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 block text-sm font-medium text-heading">{t('appearance.cover')}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {COVERS.map((seed) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => updateSurvey(survey.id, { coverSeed: seed })}
                  className={`relative overflow-hidden rounded-xl border-2 transition ${
                    survey.coverSeed === seed ? 'border-brand-500' : 'border-transparent hover:border-brand-200'
                  }`}
                >
                  <img src={svImage(seed, 320, 160)} alt="" loading="lazy" className="h-20 w-full object-cover" />
                  {survey.coverSeed === seed && (
                    <span className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white">
                      <IconBase name="check" size={13} strokeWidth={3} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="s-thanks">
              {t('appearance.thankYou')}
            </label>
            <textarea
              id="s-thanks"
              rows={3}
              value={survey.thankYou}
              onChange={(e) => updateSurvey(survey.id, { thankYou: e.target.value })}
              className="focus-ring w-full resize-y rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            />
            <p className="mt-1.5 text-xs text-muted">{t('appearance.thankYouHint')}</p>
          </div>
        </div>
      </div>

      <div className="surface-card min-w-0 rounded-2xl border p-5 md:p-6">
        <h2 className="text-base font-semibold text-heading">{t('appearance.previewTitle')}</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-themed">
          <img src={svImage(survey.coverSeed, 640, 280)} alt="" className="h-28 w-full object-cover" />
          <div className="p-4">
            <p className="text-sm font-semibold break-words text-heading">{survey.title}</p>
            <p className="mt-1 line-clamp-3 text-xs text-muted">{survey.description}</p>
            <span
              className="mt-4 flex h-10 items-center justify-center rounded-lg text-xs font-medium text-white"
              style={{ backgroundColor: survey.color }}
            >
              {t('fill.start')}
            </span>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted">{t('appearance.previewHint')}</p>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader
        title={survey.title}
        subtitle={t('builder.subtitle')}
        crumbs={[
          { label: t('appNav.forms'), href: '/app/formularios', icon: 'clipboard-list' },
          { label: survey.title },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <SurveyStatus status={survey.status} />
            <Link
              to={`/f/${survey.slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="eye" size={16} />
              {t('builder.openPublic')}
            </Link>
            <Link
              to={`/app/formularios/${survey.id}/respostas`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="chart" size={16} />
              {t('forms.results')}
            </Link>
            {survey.status === 'publicado' ? (
              <button
                type="button"
                onClick={() => {
                  closeSurvey(survey.id)
                  notify(t('forms.closed'))
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="lock" size={16} />
                {t('forms.close')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  publishSurvey(survey.id)
                  notify(t('forms.published'))
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="rocket" size={16} />
                {t('forms.publish')}
              </button>
            )}
          </div>
        }
      />

      <p className="mb-5 flex items-center gap-2 text-xs text-muted">
        <IconBase name="check-circle" size={14} className="text-success-500" />
        {t('builder.autosave')}
      </p>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: t('builder.tabs.questions'), icon: 'list', content: questionsTab },
          { label: t('builder.tabs.logic'), icon: 'git-branch', content: logicTab },
          { label: t('builder.tabs.appearance'), icon: 'palette', content: appearanceTab },
          { label: t('builder.tabs.share'), icon: 'share', content: <ShareBox survey={survey} /> },
        ]}
      />
    </>
  )
}
