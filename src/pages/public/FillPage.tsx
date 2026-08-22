import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { useFillingStore } from '@/stores/filling'
import { ordered, surveyBySlug, validateAnswer, type FieldError } from '@/data/query'
import { svImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import ProgressBar from '@/components/sv/ProgressBar'
import QuestionRenderer from '@/components/sv/QuestionRenderer'

export default function FillPage() {
  const { t } = useTranslation()
  const { slug = '' } = useParams()
  const navigate = useNavigate()

  const surveys = useSurveyStore((s) => s.surveys)
  const registerResponse = useSurveyStore((s) => s.registerResponse)
  const registerView = useSurveyStore((s) => s.registerView)

  const survey = surveyBySlug(surveys, slug)
  usePageTitle(survey?.title)

  const filling = useFillingStore()
  const [error, setError] = useState<FieldError | null>(null)
  const [intro, setIntro] = useState(true)
  const viewed = useRef(false)

  useEffect(() => {
    if (!survey) return
    filling.start(survey)
    if (!viewed.current) {
      viewed.current = true
      registerView(survey.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [survey?.id])

  useEffect(() => {
    if (survey && filling.slug === survey.slug && Object.keys(filling.answers).length > 0) setIntro(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [survey?.id])

  const questions = useMemo(() => (survey ? ordered(survey.questions) : []), [survey])
  const question = survey ? questions[filling.index] : undefined
  const progress = survey ? filling.progress(survey) : { current: 0, total: 0, percent: 0 }

  if (!survey) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="clipboard-list" size={30} />
        </span>
        <h1 className="mt-6 text-xl font-semibold text-heading">{t('fill.notFoundTitle')}</h1>
        <p className="mt-2 text-sm text-muted">{t('fill.notFoundDesc')}</p>
        <Link
          to="/"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-medium text-white"
        >
          <IconBase name="arrow-right" size={16} />
          {t('fill.backHome')}
        </Link>
      </div>
    )
  }

  if (survey.status !== 'publicado') {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-warning-50 text-warning-600 dark:bg-warning-500/15">
          <IconBase name={survey.status === 'encerrado' ? 'lock' : 'edit'} size={30} />
        </span>
        <h1 className="mt-6 text-xl font-semibold text-heading">
          {t(survey.status === 'encerrado' ? 'fill.closedTitle' : 'fill.draftTitle')}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {t(survey.status === 'encerrado' ? 'fill.closedDesc' : 'fill.draftDesc')}
        </p>
        <Link
          to="/modelos"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-medium text-white"
        >
          <IconBase name="layers" size={16} />
          {t('fill.seeTemplates')}
        </Link>
      </div>
    )
  }

  const submitNow = () => {
    const { answers, durationSec } = filling.submit(survey)
    registerResponse({
      surveyId: survey.id,
      answers,
      durationSec,
      completed: true,
      source: 'link',
    })
    navigate(`/f/${survey.slug}/obrigado`)
  }

  const handleNext = () => {
    if (!question) {
      submitNow()
      return
    }
    const value = filling.answers[question.id]
    const err = validateAnswer(question, value)
    if (err) {
      setError(err)
      return
    }
    setError(null)
    if (filling.isLast(survey)) {
      submitNow()
      return
    }
    filling.goNext(survey)
  }

  const handleBack = () => {
    setError(null)
    filling.goBack(survey)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      {intro ? (
        <div className="surface-card overflow-hidden rounded-3xl border shadow-theme-lg">
          <img src={svImage(survey.coverSeed, 960, 420)} alt="" className="h-40 w-full object-cover sm:h-56" />
          <div className="p-6 sm:p-8">
            <h1 className="text-title-sm font-bold break-words text-heading">{survey.title}</h1>
            <p className="mt-3 text-sm text-muted sm:text-base">{survey.description}</p>

            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <div>
                <dt className="text-xs text-muted">{t('fill.questionsCount')}</dt>
                <dd className="text-sm font-semibold text-heading">{questions.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('fill.estimated')}</dt>
                <dd className="text-sm font-semibold text-heading">
                  {t('fill.minutes', { count: Math.max(1, Math.round(questions.length * 0.6)) })}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('fill.oneAtATime')}</dt>
                <dd className="text-sm font-semibold text-heading">{t('fill.oneAtATimeValue')}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setIntro(false)}
              className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium text-white transition sm:w-auto"
              style={{ backgroundColor: survey.color }}
            >
              <IconBase name="play" size={18} />
              {t('fill.start')}
            </button>
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-3xl border p-6 shadow-theme-lg sm:p-8">
          <div className="mb-8">
            <ProgressBar
              current={progress.current}
              total={progress.total}
              percent={progress.percent}
              color={survey.color}
            />
          </div>

          {question ? (
            <>
              <QuestionRenderer
                question={question}
                value={filling.answers[question.id]}
                onChange={(value) => {
                  filling.setAnswer(question.id, value)
                  setError(null)
                }}
                error={error}
                color={survey.color}
              />

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={progress.current <= 1}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
                >
                  <IconBase name="chevron-left" size={16} />
                  {t('common.back')}
                </button>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                  {!question.required && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null)
                        if (filling.isLast(survey)) {
                          handleNext()
                          return
                        }
                        filling.goNext(survey)
                      }}
                      className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-medium text-muted transition hover:text-heading"
                    >
                      {t('fill.skip')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium text-white transition"
                    style={{ backgroundColor: survey.color }}
                  >
                    {filling.isLast(survey) ? t('fill.submit') : t('common.next')}
                    <IconBase name={filling.isLast(survey) ? 'send' : 'arrow-right'} size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-muted">{t('fill.done')}</p>
              <button
                type="button"
                onClick={submitNow}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white"
              >
                <IconBase name="send" size={16} />
                {t('fill.submit')}
              </button>
            </div>
          )}

          <p className="mt-8 border-t border-themed pt-5 text-xs text-muted">{t('fill.logicHint')}</p>
        </div>
      )}
    </div>
  )
}
