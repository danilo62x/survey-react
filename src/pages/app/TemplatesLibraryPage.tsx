import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import TemplateCard from '@/components/sv/TemplateCard'
import QuestionRenderer from '@/components/sv/QuestionRenderer'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useUiStore } from '@/stores/ui'
import { ordered } from '@/data/query'
import type { TemplateModel } from '@/data/types'

export default function TemplatesLibraryPage() {
  const { t } = useTranslation()
  usePageTitle(t('templates.libraryTitle'))
  const navigate = useNavigate()

  const templates = useSurveyStore((s) => s.templates)
  const createFromTemplate = useSurveyStore((s) => s.createFromTemplate)
  const notify = useUiStore((s) => s.notifySuccess)

  const [preview, setPreview] = useState<TemplateModel | null>(null)
  const [term, setTerm] = useState('')

  const filtered = templates.filter((tpl) =>
    `${tpl.name} ${tpl.objective}`.toLowerCase().includes(term.trim().toLowerCase())
  )

  const use = (template: TemplateModel) => {
    const created = createFromTemplate(template.id)
    if (created) {
      notify(t('templates.created', { name: template.name }))
      navigate(`/app/formularios/${created.id}`)
    }
  }

  return (
    <>
      <PageHeader title={t('templates.libraryTitle')} subtitle={t('templates.librarySubtitle')} />

      <div className="mb-6 max-w-md">
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t('templates.searchPlaceholder')}
            className="focus-ring surface-card w-full rounded-xl border py-2.5 pr-3 pl-9 text-sm text-body"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="layers"
            title={t('templates.emptyTitle')}
            description={t('templates.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => setTerm('')}
                className="inline-flex h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => (
            <div key={template.id} className="flex flex-col gap-2">
              <TemplateCard template={template} actionLabel={t('templates.use')} onAction={() => use(template)} />
              <button
                type="button"
                onClick={() => setPreview(template)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-themed text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="eye" size={14} />
                {t('templates.preview')}
              </button>
            </div>
          ))}
        </div>
      )}

      <ModalBase
        open={preview !== null}
        onClose={() => setPreview(null)}
        title={preview?.name}
        subtitle={preview?.objective}
        size="xl"
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            >
              {t('common.close')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (preview) use(preview)
                setPreview(null)
              }}
              className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('templates.use')}
            </button>
          </>
        )}
      >
        {preview && (
          <div className="flex max-h-[60vh] flex-col gap-8 overflow-y-auto pr-1">
            {ordered(preview.questions).map((question, index) => (
              <div key={question.id} className="min-w-0 border-b border-themed pb-6 last:border-0 last:pb-0">
                <p className="mb-2 text-xs text-muted">
                  {t('results.questionNumber', { index: index + 1 })} · {t(`questionTypes.${question.type}`)}
                </p>
                <QuestionRenderer
                  question={question}
                  value={undefined}
                  onChange={() => undefined}
                  color={preview.color}
                  preview
                />
              </div>
            ))}
          </div>
        )}
      </ModalBase>
    </>
  )
}
