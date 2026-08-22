import { useTranslation } from 'react-i18next'
import type { Slice } from '@/data/types'

const PALETTE = ['#465fff', '#12b76a', '#f79009', '#f04438', '#0ba5ec', '#7592ff', '#039855', '#dc6803']

interface Props {
  slices: Slice[]
  /** `stacked` desenha uma barra única com todas as opções — usado na múltipla escolha. */
  variant?: 'bar' | 'stacked'
  color?: string
}

/** Barra para escolha única; barra empilhada para múltipla escolha. */
export default function ChoiceChart({ slices, variant = 'bar', color = '#465fff' }: Props) {
  const { t } = useTranslation()
  const total = slices.reduce((sum, s) => sum + s.value, 0)

  if (total === 0) {
    return <p className="text-sm text-muted">{t('results.noAnswers')}</p>
  }

  if (variant === 'stacked') {
    const positive = slices.filter((s) => s.value > 0)
    return (
      <div>
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          {positive.map((slice, i) => (
            <span
              key={slice.label}
              title={`${slice.label}: ${slice.value}`}
              style={{ width: `${(slice.value / total) * 100}%`, backgroundColor: PALETTE[i % PALETTE.length] }}
            />
          ))}
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {slices.map((slice, i) => (
            <li key={slice.label} className="flex min-w-0 items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
              />
              <span className="min-w-0 flex-1 truncate text-body" title={slice.label}>
                {slice.label}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {slice.value} · {slice.percent}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const max = Math.max(...slices.map((s) => s.value), 1)

  return (
    <ul className="flex flex-col gap-3">
      {slices.map((slice) => (
        <li key={slice.label} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-body" title={slice.label}>
              {slice.label}
            </span>
            <span className="shrink-0 tabular-nums text-muted">
              {slice.value} · {slice.percent}%
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full"
              style={{ width: `${(slice.value / max) * 100}%`, backgroundColor: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
