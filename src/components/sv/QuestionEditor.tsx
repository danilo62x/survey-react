import { useTranslation } from 'react-i18next'
import type { Choice, Question, QuestionType } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { QUESTION_ICON, QUESTION_TYPES, hasChoices, hasRange, isMatrix } from '@/lib/questionTypes'

interface Props {
  question: Question
  onChange: (patch: Partial<Question>) => void
  onRemove: () => void
}

const label = 'mb-1.5 block text-sm font-medium text-heading'
const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body placeholder:text-muted'

/** Painel lateral que edita a pergunta selecionada no construtor. */
export default function QuestionEditor({ question, onChange, onRemove }: Props) {
  const { t } = useTranslation()

  const setChoice = (id: string, value: string) =>
    onChange({ choices: question.choices.map((c) => (c.id === id ? { ...c, label: value } : c)) })

  const addChoice = () => {
    const next: Choice = {
      id: `${question.id}-o${question.choices.length + 1}-${Math.random().toString(36).slice(2, 5)}`,
      label: t('builder.newOption', { index: question.choices.length + 1 }),
    }
    onChange({ choices: [...question.choices, next] })
  }

  const removeChoice = (id: string) => onChange({ choices: question.choices.filter((c) => c.id !== id) })

  const setListItem = (key: 'rows' | 'columns', index: number, value: string) =>
    onChange({ [key]: question[key].map((item, i) => (i === index ? value : item)) } as Partial<Question>)

  const addListItem = (key: 'rows' | 'columns') =>
    onChange({
      [key]: [...question[key], t(key === 'rows' ? 'builder.newRow' : 'builder.newColumn')],
    } as Partial<Question>)

  const removeListItem = (key: 'rows' | 'columns', index: number) =>
    onChange({ [key]: question[key].filter((_, i) => i !== index) } as Partial<Question>)

  const changeType = (type: QuestionType) => {
    const patch: Partial<Question> = { type }
    if (hasChoices(type) && question.choices.length === 0) {
      patch.choices = [1, 2, 3].map((n) => ({
        id: `${question.id}-o${n}`,
        label: t('builder.newOption', { index: n }),
      }))
    }
    if (type === 'escala' && question.min === null) {
      patch.min = 1
      patch.max = 5
    }
    if (type === 'numero' && question.min === null) {
      patch.min = 0
      patch.max = 100
    }
    if (isMatrix(type) && question.rows.length === 0) {
      patch.rows = [t('builder.newRow')]
      patch.columns = [t('builder.newColumn')]
    }
    onChange(patch)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <label className={label} htmlFor="q-type">
          {t('builder.fields.type')}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <IconBase name={QUESTION_ICON[question.type]} size={16} />
          </span>
          <select
            id="q-type"
            value={question.type}
            onChange={(e) => changeType(e.target.value as QuestionType)}
            className={`${control} pl-9`}
          >
            {QUESTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`questionTypes.${type}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="q-title">
          {t('builder.fields.title')}
        </label>
        <textarea
          id="q-title"
          rows={2}
          value={question.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={t('builder.fields.titlePlaceholder')}
          className={`${control} resize-y`}
        />
      </div>

      <div>
        <label className={label} htmlFor="q-help">
          {t('builder.fields.help')}
        </label>
        <input
          id="q-help"
          value={question.help}
          onChange={(e) => onChange({ help: e.target.value })}
          placeholder={t('builder.fields.helpPlaceholder')}
          className={control}
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-themed px-4 py-3">
        <div className="min-w-0 pr-3">
          <p className="text-sm font-medium text-heading">{t('builder.fields.required')}</p>
          <p className="text-xs text-muted">{t('builder.fields.requiredHint')}</p>
        </div>
        <SwitchToggle checked={question.required} onChange={(v) => onChange({ required: v })} />
      </div>

      {hasChoices(question.type) && (
        <div>
          <p className={label}>{t('builder.fields.options')}</p>
          <ul className="flex flex-col gap-2">
            {question.choices.map((choice) => (
              <li key={choice.id} className="flex items-center gap-2">
                <input
                  value={choice.label}
                  onChange={(e) => setChoice(choice.id, e.target.value)}
                  className={control}
                />
                <button
                  type="button"
                  onClick={() => removeChoice(choice.id)}
                  disabled={question.choices.length <= 1}
                  aria-label={t('common.remove')}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500 disabled:opacity-40"
                >
                  <IconBase name="trash" size={15} />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={addChoice}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400"
          >
            <IconBase name="plus" size={15} />
            {t('builder.addOption')}
          </button>
        </div>
      )}

      {hasRange(question.type) && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="q-min">
              {t('builder.fields.min')}
            </label>
            <input
              id="q-min"
              type="number"
              value={question.min ?? ''}
              onChange={(e) => onChange({ min: e.target.value === '' ? null : Number(e.target.value) })}
              className={control}
            />
          </div>
          <div>
            <label className={label} htmlFor="q-max">
              {t('builder.fields.max')}
            </label>
            <input
              id="q-max"
              type="number"
              value={question.max ?? ''}
              onChange={(e) => onChange({ max: e.target.value === '' ? null : Number(e.target.value) })}
              className={control}
            />
          </div>
        </div>
      )}

      {isMatrix(question.type) &&
        (['rows', 'columns'] as const).map((key) => (
          <div key={key}>
            <p className={label}>{t(key === 'rows' ? 'builder.fields.rows' : 'builder.fields.columns')}</p>
            <ul className="flex flex-col gap-2">
              {question[key].map((item, index) => (
                <li key={`${key}-${index}`} className="flex items-center gap-2">
                  <input
                    value={item}
                    onChange={(e) => setListItem(key, index, e.target.value)}
                    className={control}
                  />
                  <button
                    type="button"
                    onClick={() => removeListItem(key, index)}
                    disabled={question[key].length <= 1}
                    aria-label={t('common.remove')}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500 disabled:opacity-40"
                  >
                    <IconBase name="trash" size={15} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => addListItem(key)}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400"
            >
              <IconBase name="plus" size={15} />
              {t(key === 'rows' ? 'builder.addRow' : 'builder.addColumn')}
            </button>
          </div>
        ))}

      <button
        type="button"
        onClick={onRemove}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-error-200 px-4 py-2.5 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/30 dark:hover:bg-error-500/10"
      >
        <IconBase name="trash" size={16} />
        {t('builder.removeQuestion')}
      </button>
    </div>
  )
}
