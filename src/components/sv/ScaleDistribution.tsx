import { useTranslation } from 'react-i18next'
import type { ScaleSummary } from '@/data/types'

interface Props {
  scale: ScaleSummary
  color?: string
  /** Rótulo da média — "Média" na escala, "Valor médio" no número. */
  averageLabel?: string
}

/** Média em destaque + distribuição em colunas — escala e número. */
export default function ScaleDistribution({ scale, color = '#465fff', averageLabel }: Props) {
  const { t } = useTranslation()
  const max = Math.max(...scale.distribution.map((d) => d.value), 1)

  if (scale.total === 0) {
    return <p className="text-sm text-muted">{t('results.noAnswers')}</p>
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="text-xs text-muted">{averageLabel ?? t('results.average')}</p>
          <p className="text-title-sm font-bold text-heading">{scale.average}</p>
        </div>
        <div>
          <p className="text-xs text-muted">{t('results.range')}</p>
          <p className="text-lg font-semibold text-heading">
            {scale.min} – {scale.max}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">{t('results.answers')}</p>
          <p className="text-lg font-semibold text-heading">{scale.total}</p>
        </div>
      </div>

      <div className="mt-6 flex items-end gap-1.5 sm:gap-2.5" style={{ height: 140 }}>
        {scale.distribution.map((step) => (
          <div key={step.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[11px] tabular-nums text-muted">{step.value}</span>
            <div
              className="w-full rounded-t-md transition-all"
              style={{
                height: `${Math.max(3, (step.value / max) * 100)}%`,
                backgroundColor: color,
                opacity: step.value === 0 ? 0.25 : 1,
              }}
              title={`${step.label}: ${step.value} (${step.percent}%)`}
            />
            <span className="w-full truncate text-center text-[11px] text-muted" title={step.label}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
