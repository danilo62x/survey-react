import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Question } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import { QUESTION_ICON } from '@/lib/questionTypes'

interface Props {
  questions: Question[]
  selectedId: string | null
  conditional: Set<string>
  onSelect: (id: string) => void
  onMove: (from: number, to: number) => void
  onRemove: (id: string) => void
  onDuplicate: (id: string) => void
}

/** Lista arrastável de perguntas — com setas para quem não usa o mouse. */
export default function QuestionList({
  questions,
  selectedId,
  conditional,
  onSelect,
  onMove,
  onRemove,
  onDuplicate,
}: Props) {
  const { t } = useTranslation()
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const drop = (to: number) => {
    if (dragIndex !== null && dragIndex !== to) onMove(dragIndex, to)
    setDragIndex(null)
    setOverIndex(null)
  }

  return (
    <ul className="flex flex-col gap-2">
      {questions.map((question, index) => {
        const active = question.id === selectedId
        return (
          <li
            key={question.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragEnd={() => {
              setDragIndex(null)
              setOverIndex(null)
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setOverIndex(index)
            }}
            onDrop={(e) => {
              e.preventDefault()
              drop(index)
            }}
            className={`group flex items-center gap-2 rounded-xl border px-3 py-2.5 transition ${
              active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed surface-card'
            } ${overIndex === index && dragIndex !== null && dragIndex !== index ? 'ring-2 ring-brand-300' : ''} ${
              dragIndex === index ? 'opacity-50' : ''
            }`}
          >
            <span className="cursor-grab text-gray-400 active:cursor-grabbing" title={t('builder.dragHint')}>
              <IconBase name="grip" size={16} />
            </span>

            <button
              type="button"
              onClick={() => onSelect(question.id)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-muted dark:bg-gray-800">
                <IconBase name={QUESTION_ICON[question.type]} size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-heading">
                  {index + 1}. {question.title || t('builder.untitledQuestion')}
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-muted">
                  {t(`questionTypes.${question.type}`)}
                  {question.required && <span className="text-error-500">*</span>}
                  {conditional.has(question.id) && (
                    <span className="inline-flex items-center gap-1 text-brand-500">
                      <IconBase name="git-branch" size={11} />
                      {t('builder.conditional')}
                    </span>
                  )}
                </span>
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-0.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
              <button
                type="button"
                onClick={() => onMove(index, index - 1)}
                disabled={index === 0}
                title={t('builder.moveUp')}
                aria-label={t('builder.moveUp')}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:text-heading disabled:opacity-30"
              >
                <IconBase name="chevron-up" size={14} />
              </button>
              <button
                type="button"
                onClick={() => onMove(index, index + 1)}
                disabled={index === questions.length - 1}
                title={t('builder.moveDown')}
                aria-label={t('builder.moveDown')}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:text-heading disabled:opacity-30"
              >
                <IconBase name="chevron-down" size={14} />
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(question.id)}
                title={t('builder.duplicateQuestion')}
                aria-label={t('builder.duplicateQuestion')}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:text-heading"
              >
                <IconBase name="copy" size={14} />
              </button>
              <button
                type="button"
                onClick={() => onRemove(question.id)}
                title={t('builder.removeQuestion')}
                aria-label={t('builder.removeQuestion')}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:text-error-500"
              >
                <IconBase name="trash" size={14} />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
