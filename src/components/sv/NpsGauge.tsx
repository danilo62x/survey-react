import { useTranslation } from 'react-i18next'
import type { NpsBreakdown } from '@/data/types'

interface Props {
  nps: NpsBreakdown
  size?: 'sm' | 'md'
}

const RADIUS = 70
const CIRCUMFERENCE = Math.PI * RADIUS

function arc(value: number) {
  // O medidor vai de -100 a +100 em meia circunferência.
  const clamped = Math.max(-100, Math.min(100, value))
  return ((clamped + 100) / 200) * CIRCUMFERENCE
}

/** Medidor de promotores, neutros e detratores — o NPS é calculado, nunca gravado. */
export default function NpsGauge({ nps, size = 'md' }: Props) {
  const { t } = useTranslation()
  const tone = nps.score >= 50 ? '#12b76a' : nps.score >= 0 ? '#f79009' : '#f04438'
  const pct = (n: number) => (nps.total ? Math.round((n / nps.total) * 1000) / 10 : 0)

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 104" className={size === 'sm' ? 'w-40' : 'w-56'} role="img" aria-label={t('results.nps')}>
        <path
          d="M20 92 A70 70 0 0 1 160 92"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          className="stroke-gray-200 dark:stroke-gray-700"
        />
        <path
          d="M20 92 A70 70 0 0 1 160 92"
          fill="none"
          stroke={tone}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${arc(nps.score)} ${CIRCUMFERENCE}`}
        />
        <text x="90" y="80" textAnchor="middle" className="fill-current text-heading" fontSize="30" fontWeight="700">
          {nps.score}
        </text>
        <text x="90" y="98" textAnchor="middle" className="fill-current text-muted" fontSize="11">
          {t('results.npsScore')}
        </text>
      </svg>

      <div className="mt-3 grid w-full grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-success-50 px-2 py-2 dark:bg-success-500/10">
          <p className="text-sm font-bold text-success-600">{pct(nps.promoters)}%</p>
          <p className="text-[11px] text-muted">{t('results.promoters')}</p>
        </div>
        <div className="rounded-lg bg-warning-50 px-2 py-2 dark:bg-warning-500/10">
          <p className="text-sm font-bold text-warning-600">{pct(nps.passives)}%</p>
          <p className="text-[11px] text-muted">{t('results.passives')}</p>
        </div>
        <div className="rounded-lg bg-error-50 px-2 py-2 dark:bg-error-500/10">
          <p className="text-sm font-bold text-error-600">{pct(nps.detractors)}%</p>
          <p className="text-[11px] text-muted">{t('results.detractors')}</p>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-muted">
        {t('results.npsFormula', { promoters: pct(nps.promoters), detractors: pct(nps.detractors) })}
      </p>
    </div>
  )
}
