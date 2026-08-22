import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { SurveyStats } from '@/data/types'
import { svImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import { SurveyStatus } from './StatusPill'

interface Props {
  stats: SurveyStats
}

export default function SurveyCard({ stats }: Props) {
  const { t } = useTranslation()
  const { survey } = stats

  return (
    <article className="surface-card flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md">
      <Link to={`/app/formularios/${survey.id}`} className="relative block h-32 overflow-hidden">
        <img
          src={svImage(survey.coverSeed, 640, 320)}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
        <span className="absolute top-3 left-3">
          <SurveyStatus status={survey.status} />
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <h3 className="text-base font-semibold break-words text-heading">{survey.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{survey.description}</p>

        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="min-w-0 rounded-lg bg-gray-50 px-2 py-2 dark:bg-gray-800/60">
            <dt className="truncate text-[11px] text-muted">{t('forms.responses')}</dt>
            <dd className="text-sm font-semibold text-heading">{stats.responses}</dd>
          </div>
          <div className="min-w-0 rounded-lg bg-gray-50 px-2 py-2 dark:bg-gray-800/60">
            <dt className="truncate text-[11px] text-muted">{t('forms.completion')}</dt>
            <dd className="text-sm font-semibold text-heading">{Math.round(stats.completionRate * 100)}%</dd>
          </div>
          <div className="min-w-0 rounded-lg bg-gray-50 px-2 py-2 dark:bg-gray-800/60">
            <dt className="truncate text-[11px] text-muted">{t('forms.nps')}</dt>
            <dd className="text-sm font-semibold text-heading">{stats.nps === null ? '—' : stats.nps}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            to={`/app/formularios/${survey.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="edit" size={14} />
            {t('forms.edit')}
          </Link>
          <Link
            to={`/app/formularios/${survey.id}/respostas`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="chart" size={14} />
            {t('forms.results')}
          </Link>
          {survey.status === 'publicado' && (
            <Link
              to={`/f/${survey.slug}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
            >
              <IconBase name="external-link" size={14} />
              {t('forms.open')}
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
