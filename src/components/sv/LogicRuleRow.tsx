import { useTranslation } from 'react-i18next'
import type { LogicAction, LogicOperator, LogicRule, Question } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  rule: LogicRule
  questions: Question[]
  onChange: (patch: Partial<LogicRule>) => void
  onRemove: () => void
}

const OPERATORS: LogicOperator[] = ['igual', 'diferente', 'maior', 'menor', 'contem']
const ACTIONS: LogicAction[] = ['pular-para', 'mostrar', 'esconder']

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

/** Uma regra: "se a resposta de X for Y, então ação sobre Z". */
export default function LogicRuleRow({ rule, questions, onChange, onRemove }: Props) {
  const { t } = useTranslation()
  const source = questions.find((q) => q.id === rule.questionId)
  const numeric = source ? ['escala', 'nps', 'numero'].includes(source.type) : false

  return (
    <li className="surface-card rounded-xl border p-4">
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label className="mb-1 block text-xs font-medium text-muted">{t('logic.ifAnswer')}</label>
          <select
            value={rule.questionId}
            onChange={(e) => onChange({ questionId: e.target.value, value: '' })}
            className={control}
          >
            {questions.map((q, i) => (
              <option key={q.id} value={q.id}>
                {i + 1}. {q.title || t('builder.untitledQuestion')}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted">{t('logic.operator')}</label>
          <select
            value={rule.operator}
            onChange={(e) => onChange({ operator: e.target.value as LogicOperator })}
            className={control}
          >
            {OPERATORS.map((op) => (
              <option key={op} value={op}>
                {t(`logic.operators.${op}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted">{t('logic.value')}</label>
          {source && source.choices.length > 0 && (rule.operator === 'igual' || rule.operator === 'diferente') ? (
            <select value={rule.value} onChange={(e) => onChange({ value: e.target.value })} className={control}>
              <option value="">{t('logic.choose')}</option>
              {source.choices.map((c) => (
                <option key={c.id} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={numeric ? 'number' : 'text'}
              value={rule.value}
              onChange={(e) => onChange({ value: e.target.value })}
              placeholder={t('logic.valuePlaceholder')}
              className={control}
            />
          )}
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-muted">{t('logic.action')}</label>
          <select
            value={rule.action}
            onChange={(e) => onChange({ action: e.target.value as LogicAction })}
            className={control}
          >
            {ACTIONS.map((action) => (
              <option key={action} value={action}>
                {t(`logic.actions.${action}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2 lg:col-span-2">
          <div className="min-w-0 flex-1">
            <label className="mb-1 block text-xs font-medium text-muted">{t('logic.target')}</label>
            <select
              value={rule.targetId}
              onChange={(e) => onChange({ targetId: e.target.value })}
              className={control}
            >
              {questions.map((q, i) => (
                <option key={q.id} value={q.id}>
                  {i + 1}. {q.title || t('builder.untitledQuestion')}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={t('logic.removeRule')}
            title={t('logic.removeRule')}
            className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
          >
            <IconBase name="trash" size={15} />
          </button>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs text-muted">
        <IconBase name="git-branch" size={14} className="mt-0.5 shrink-0" />
        <span className="min-w-0">
          {t('logic.sentence', {
            question: source?.title || t('builder.untitledQuestion'),
            operator: t(`logic.operators.${rule.operator}`).toLowerCase(),
            value: rule.value || '—',
            action: t(`logic.actions.${rule.action}`).toLowerCase(),
            target: questions.find((q) => q.id === rule.targetId)?.title || t('builder.untitledQuestion'),
          })}
        </span>
      </p>
    </li>
  )
}
