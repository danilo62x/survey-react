import { useTranslation } from 'react-i18next'
import type { QuestionSummary } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import { QUESTION_ICON } from '@/lib/questionTypes'
import ChoiceChart from './ChoiceChart'
import ScaleDistribution from './ScaleDistribution'
import NpsGauge from './NpsGauge'
import MatrixHeat from './MatrixHeat'
import TermCloud from './TermCloud'

interface Props {
  summary: QuestionSummary
  index: number
  color?: string
}

/** Um gráfico por tipo de pergunta — o resumo escolhe o recorte certo. */
export default function QuestionSummaryCard({ summary, index, color = '#465fff' }: Props) {
  const { t } = useTranslation()
  const { question } = summary

  function chart() {
    switch (summary.kind) {
      case 'escolha':
        return <ChoiceChart slices={summary.slices} color={color} />
      case 'multipla':
        return <ChoiceChart slices={summary.slices} variant="stacked" color={color} />
      case 'escala':
        return summary.scale ? <ScaleDistribution scale={summary.scale} color={color} /> : null
      case 'numero':
        return summary.scale ? (
          <ScaleDistribution scale={summary.scale} color={color} averageLabel={t('results.averageValue')} />
        ) : null
      case 'nps':
        return summary.nps ? <NpsGauge nps={summary.nps} /> : null
      case 'matriz':
        return summary.matrix ? <MatrixHeat matrix={summary.matrix} color={color} /> : null
      case 'data':
        return <ChoiceChart slices={summary.slices} color={color} />
      default:
        return <TermCloud terms={summary.terms} samples={summary.samples} />
    }
  }

  return (
    <section className="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: color }}
          >
            <IconBase name={QUESTION_ICON[question.type]} size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted">
              {t('results.questionNumber', { index: index + 1 })} · {t(`questionTypes.${question.type}`)}
            </p>
            <h3 className="mt-0.5 text-base font-semibold break-words text-heading">
              {question.title || t('builder.untitledQuestion')}
            </h3>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-heading">{summary.answered}</p>
          <p className="text-xs text-muted">
            {summary.skipped === 0 ? t('results.noSkips') : t('results.skippedCount', { count: summary.skipped })}
          </p>
        </div>
      </div>

      <div className="mt-6">{chart()}</div>
    </section>
  )
}
