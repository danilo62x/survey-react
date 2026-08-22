import { useTranslation } from 'react-i18next'
import type { AnswerValue, Question } from '@/data/types'
import type { FieldError } from '@/data/query'
import IconBase from '@/components/ui/IconBase'

interface Props {
  question: Question
  value: AnswerValue | undefined
  onChange: (value: AnswerValue) => void
  error?: FieldError | null
  color?: string
  /** Modo prévia: os controles ficam visíveis, porém inertes. */
  preview?: boolean
}

const controlBase =
  'focus-ring w-full rounded-xl border bg-transparent px-4 py-3 text-sm text-body placeholder:text-muted'

export default function QuestionRenderer({
  question,
  value,
  onChange,
  error = null,
  color = '#465fff',
  preview = false,
}: Props) {
  const { t } = useTranslation()
  const borderClass = error ? 'border-error-500' : 'border-themed'
  const disabled = preview

  const selectedList = Array.isArray(value) ? value : []
  const matrixValue = (value && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}) as Record<string, string>

  const optionClass = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
      active
        ? 'border-brand-500 bg-brand-50 text-heading dark:bg-brand-500/15'
        : 'border-themed text-body hover:border-brand-300'
    } ${disabled ? 'cursor-default' : 'cursor-pointer'}`

  function renderControl() {
    switch (question.type) {
      case 'texto-longo':
        return (
          <textarea
            rows={5}
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t('fill.placeholders.longText')}
            className={`${controlBase} ${borderClass} resize-y`}
          />
        )

      case 'email':
        return (
          <input
            type="email"
            inputMode="email"
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="voce@empresa.com"
            className={`${controlBase} ${borderClass}`}
          />
        )

      case 'numero':
        return (
          <input
            type="number"
            inputMode="numeric"
            disabled={disabled}
            min={question.min ?? undefined}
            max={question.max ?? undefined}
            value={value === undefined || value === null ? '' : String(value)}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder={
              question.min !== null && question.max !== null
                ? t('fill.placeholders.numberRange', { min: question.min, max: question.max })
                : t('fill.placeholders.number')
            }
            className={`${controlBase} ${borderClass}`}
          />
        )

      case 'data':
        return (
          <input
            type="date"
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            className={`${controlBase} ${borderClass}`}
          />
        )

      case 'escolha-unica':
        return (
          <div className="flex flex-col gap-2">
            {question.choices.map((choice) => {
              const active = value === choice.label
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(choice.label)}
                  className={optionClass(active)}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active ? 'border-brand-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {active && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{choice.label}</span>
                </button>
              )
            })}
          </div>
        )

      case 'multipla-escolha':
        return (
          <div className="flex flex-col gap-2">
            {question.choices.map((choice) => {
              const active = selectedList.includes(choice.label)
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    onChange(
                      active
                        ? selectedList.filter((v) => v !== choice.label)
                        : [...selectedList, choice.label]
                    )
                  }
                  className={optionClass(active)}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                      active ? 'border-brand-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                    style={active ? { backgroundColor: color, borderColor: color } : undefined}
                  >
                    {active && <IconBase name="check" size={12} strokeWidth={3} className="text-white" />}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{choice.label}</span>
                </button>
              )
            })}
          </div>
        )

      case 'escala': {
        const min = question.min ?? 1
        const max = question.max ?? 5
        const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i)
        return (
          <div>
            <div className="flex flex-wrap gap-2">
              {steps.map((step) => {
                const active = Number(value) === step
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(step)}
                    className={`h-11 min-w-11 flex-1 rounded-xl border text-sm font-semibold transition sm:flex-none ${
                      active ? 'text-white' : 'border-themed text-body hover:border-brand-300'
                    }`}
                    style={active ? { backgroundColor: color, borderColor: color } : undefined}
                  >
                    {step}
                  </button>
                )
              })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted">
              <span>{t('fill.scaleLow')}</span>
              <span>{t('fill.scaleHigh')}</span>
            </div>
          </div>
        )
      }

      case 'nps': {
        const steps = Array.from({ length: 11 }, (_, i) => i)
        return (
          <div>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
              {steps.map((step) => {
                const active = Number(value) === step
                const tone = step <= 6 ? '#f04438' : step <= 8 ? '#f79009' : '#12b76a'
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(step)}
                    className={`h-11 rounded-lg border text-sm font-semibold transition ${
                      active ? 'text-white' : 'border-themed text-body hover:border-brand-300'
                    }`}
                    style={active ? { backgroundColor: tone, borderColor: tone } : undefined}
                  >
                    {step}
                  </button>
                )
              })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted">
              <span>{t('fill.npsLow')}</span>
              <span>{t('fill.npsHigh')}</span>
            </div>
          </div>
        )
      }

      case 'matriz':
        return (
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-1/3 px-2 pb-2 text-left text-xs font-medium text-muted" />
                  {question.columns.map((column) => (
                    <th key={column} className="px-2 pb-2 text-center text-xs font-medium text-muted">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {question.rows.map((row) => (
                  <tr key={row} className="border-t border-themed">
                    <th scope="row" className="py-3 pr-3 text-left text-sm font-medium text-body">
                      {row}
                    </th>
                    {question.columns.map((column) => {
                      const active = matrixValue[row] === column
                      return (
                        <td key={column} className="px-2 py-3 text-center">
                          <button
                            type="button"
                            disabled={disabled}
                            aria-label={`${row} — ${column}`}
                            onClick={() => onChange({ ...matrixValue, [row]: column })}
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                              active ? 'border-brand-500' : 'border-gray-300 dark:border-gray-600'
                            }`}
                          >
                            {active && (
                              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                            )}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )

      default:
        return (
          <input
            type="text"
            disabled={disabled}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t('fill.placeholders.shortText')}
            className={`${controlBase} ${borderClass}`}
          />
        )
    }
  }

  return (
    <div className="min-w-0">
      <h2 className="text-lg font-semibold text-heading sm:text-xl">
        {question.title || t('builder.untitledQuestion')}
        {question.required && <span className="ml-1 text-error-500">*</span>}
      </h2>
      {question.help && <p className="mt-1.5 text-sm text-muted">{question.help}</p>}
      <div className="mt-5">{renderControl()}</div>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-error-500">
          <IconBase name="alert-triangle" size={14} />
          {t(error.key, error.params)}
        </p>
      )}
    </div>
  )
}
