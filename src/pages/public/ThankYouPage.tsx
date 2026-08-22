import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useFillingStore } from '@/stores/filling'
import { answerToText, ordered, surveyBySlug } from '@/data/query'
import IconBase from '@/components/ui/IconBase'

export default function ThankYouPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const navigate = useNavigate()

  const surveys = useSurveyStore((s) => s.surveys)
  const survey = surveyBySlug(surveys, slug)
  usePageTitle(t('thanks.title'))

  const submitted = useFillingStore((s) => s.submittedAnswers)
  const fillingSlug = useFillingStore((s) => s.slug)
  const restart = useFillingStore((s) => s.restart)

  const answered = survey && fillingSlug === survey.slug ? submitted : {}
  const rows = survey
    ? ordered(survey.questions).filter((q) => answered[q.id] !== undefined)
    : []

  const answerAgain = () => {
    restart()
    navigate(`/f/${slug}`)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="surface-card rounded-3xl border p-6 text-center shadow-theme-lg sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="check-circle" size={32} />
        </span>
        <h1 className="mt-6 text-title-sm font-bold text-heading">{t('thanks.title')}</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted sm:text-base">
          {survey ? survey.thankYou : t('thanks.generic')}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={answerAgain}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="refresh-cw" size={16} />
            {t('thanks.again')}
          </button>
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="globe" size={16} />
            {t('thanks.home')}
          </Link>
        </div>
      </div>

      {rows.length > 0 && (
        <section className="surface-card mt-6 rounded-3xl border p-6 sm:p-8">
          <h2 className="text-base font-semibold text-heading">{t('thanks.summary')}</h2>
          <p className="mt-1 text-sm text-muted">{t('thanks.summaryDesc')}</p>
          <dl className="mt-6 flex flex-col gap-4">
            {rows.map((question, index) => (
              <div key={question.id} className="min-w-0 border-b border-themed pb-4 last:border-0 last:pb-0">
                <dt className="text-sm font-medium break-words text-heading">
                  {index + 1}. {question.title}
                </dt>
                <dd className="mt-1 text-sm break-words text-muted">{answerToText(answered[question.id])}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}
