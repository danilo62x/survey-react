import { useTranslation } from 'react-i18next'
import type { TemplateModel } from '@/data/types'
import { svImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import { QUESTION_ICON } from '@/lib/questionTypes'

interface Props {
  template: TemplateModel
  /** Ação principal — "Usar este modelo" na área logada, "Ver perguntas" no site. */
  actionLabel: string
  onAction: () => void
  showCover?: boolean
}

export default function TemplateCard({ template, actionLabel, onAction, showCover = true }: Props) {
  const { t } = useTranslation()
  const preview = template.questions.slice(0, 4)

  return (
    <article className="surface-card flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md">
      {showCover && (
        <div className="relative h-28 overflow-hidden">
          <img src={svImage(template.slug, 640, 280)} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span
            className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-theme-md"
            style={{ backgroundColor: template.color }}
          >
            <IconBase name={template.icon} size={20} />
          </span>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex min-w-0 items-start gap-3">
          {!showCover && (
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: template.color }}
            >
              <IconBase name={template.icon} size={20} />
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-base font-semibold break-words text-heading">{template.name}</h3>
            <p className="mt-1 text-sm text-muted">{template.objective}</p>
          </div>
        </div>

        <ul className="mt-4 flex flex-1 flex-col gap-1.5">
          {preview.map((question) => (
            <li key={question.id} className="flex min-w-0 items-center gap-2 text-xs text-muted">
              <IconBase name={QUESTION_ICON[question.type]} size={13} className="shrink-0" />
              <span className="min-w-0 truncate">{question.title}</span>
            </li>
          ))}
          {template.questions.length > preview.length && (
            <li className="text-xs text-muted">
              {t('templates.more', { count: template.questions.length - preview.length })}
            </li>
          )}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-muted">{t('templates.questionCount', { count: template.questions.length })}</span>
          <button
            type="button"
            onClick={onAction}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={14} />
            {actionLabel}
          </button>
        </div>
      </div>
    </article>
  )
}
