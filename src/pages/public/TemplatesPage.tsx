import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import type { TemplateModel } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import TemplateCard from '@/components/sv/TemplateCard'
import QuestionRenderer from '@/components/sv/QuestionRenderer'
import { ordered } from '@/data/query'

export default function TemplatesPage() {
  const { t } = useTranslation()
  usePageTitle(t('templates.publicTitle'))
  const location = useLocation()

  const templates = useSurveyStore((s) => s.templates)
  const [term, setTerm] = useState('')
  const [preview, setPreview] = useState<TemplateModel | null>(null)

  // Vindo da home com #slug, o modelo já abre em prévia.
  useEffect(() => {
    const slug = location.hash.replace('#', '')
    if (!slug) return
    const found = templates.find((tpl) => tpl.slug === slug)
    if (found) setPreview(found)
  }, [location.hash, templates])

  const filtered = templates.filter((tpl) => {
    const haystack = `${tpl.name} ${tpl.objective}`.toLowerCase()
    return haystack.includes(term.trim().toLowerCase())
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">{t('templates.eyebrow')}</p>
        <h1 className="mt-2 text-title-sm font-bold text-heading sm:text-title-md">{t('templates.publicTitle')}</h1>
        <p className="mt-3 text-muted">{t('templates.publicSubtitle')}</p>
      </header>

      <div className="mt-8 max-w-md">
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
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <div key={template.id} id={template.slug}>
              <TemplateCard
                template={template}
                actionLabel={t('templates.preview')}
                onAction={() => setPreview(template)}
              />
            </div>
          ))}
        </div>
      )}

      <section className="mt-14 overflow-hidden rounded-3xl border border-themed bg-brand-500 px-6 py-10 text-center sm:px-10">
        <h2 className="text-title-sm font-bold text-white">{t('templates.ctaTitle')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">{t('templates.ctaDesc')}</p>
        <Link
          to="/registro"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-medium text-brand-600 transition hover:bg-brand-50"
        >
          <IconBase name="plus" size={18} />
          {t('templates.ctaButton')}
        </Link>
      </section>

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
            <Link
              to="/registro"
              className="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('templates.useTemplate')}
            </Link>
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
    </div>
  )
}
