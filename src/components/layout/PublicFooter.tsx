import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { useSurveyStore } from '@/stores/survey'

export default function PublicFooter() {
  const { t } = useTranslation()
  const surveys = useSurveyStore((s) => s.surveys)
  const year = new Date().getFullYear()
  const published = surveys.filter((s) => s.status === 'publicado').slice(0, 3)

  return (
    <footer className="surface-card border-t border-themed">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="clipboard-list" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('landing.footer.tagline')}</p>
          </div>
          <div className="flex min-w-0 flex-wrap gap-x-10 gap-y-2 text-sm">
            <Link to="/" className="text-muted transition hover:text-brand-600">
              {t('nav.home')}
            </Link>
            <Link to="/modelos" className="text-muted transition hover:text-brand-600">
              {t('nav.templates')}
            </Link>
            {published.map((survey) => (
              <Link
                key={survey.id}
                to={`/f/${survey.slug}`}
                className="max-w-[16rem] truncate text-muted transition hover:text-brand-600"
              >
                {survey.title}
              </Link>
            ))}
            <Link to="/contato" className="text-muted transition hover:text-brand-600">
              {t('nav.contact')}
            </Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">
            © {year} {t('brand')}. {t('landing.footer.rights')}
          </p>
          <div className="flex items-center gap-3">
            {['github', 'slack', 'globe'].map((icon) => (
              <a
                key={icon}
                href="#"
                aria-label={icon}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={icon} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
