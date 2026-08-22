import { useTranslation } from 'react-i18next'

interface Props {
  current: number
  total: number
  percent: number
  color?: string
}

/** Barra de progresso do formulário público — conta só as perguntas alcançáveis. */
export default function ProgressBar({ current, total, percent, color = '#465fff' }: Props) {
  const { t } = useTranslation()
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>{t('fill.step', { current, total })}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${Math.max(4, percent)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}
