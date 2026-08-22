import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useSurveyStore } from '@/stores/survey'
import { PLANS_LIST, TESTIMONIALS, svImage } from '@/data/mock'
import { QUESTION_COLOR, QUESTION_ICON, QUESTION_TYPES } from '@/lib/questionTypes'
import { formatCurrency, formatNumber } from '@/lib/format'
import { surveyStats } from '@/data/query'

const STEPS = ['build', 'share', 'read'] as const
const FAQ_ITEMS = ['logic', 'export', 'brand', 'limits', 'privacy'] as const

export default function HomePage() {
  const { t, i18n } = useTranslation()
  usePageTitle()
  const navigate = useNavigate()

  const surveys = useSurveyStore((s) => s.surveys)
  const responses = useSurveyStore((s) => s.responses)
  const templates = useSurveyStore((s) => s.templates)
  const [openFaq, setOpenFaq] = useState<string | null>('logic')

  const published = surveys.filter((s) => s.status === 'publicado')
  const highlight = surveyStats(published, responses).sort((a, b) => b.responses - a.responses)[0]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-themed">
        <div className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-brand-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-themed px-3 py-1 text-xs font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
              {t('home.hero.badge', { total: formatNumber(responses.length, i18n.language) })}
            </span>
            <h1 className="mt-5 text-title-sm font-bold text-heading sm:text-title-md">{t('home.hero.title')}</h1>
            <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">{t('home.hero.subtitle')}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={highlight ? `/f/${highlight.survey.slug}` : '/modelos'}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="play" size={18} />
                {t('home.hero.tryForm')}
              </Link>
              <Link
                to="/modelos"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="layers" size={18} />
                {t('home.hero.seeTemplates')}
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              <div className="min-w-0">
                <dt className="truncate text-xs text-muted">{t('home.hero.statForms')}</dt>
                <dd className="text-title-sm font-bold text-heading">{surveys.length}</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-xs text-muted">{t('home.hero.statResponses')}</dt>
                <dd className="text-title-sm font-bold text-heading">{responses.length}</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-xs text-muted">{t('home.hero.statTypes')}</dt>
                <dd className="text-title-sm font-bold text-heading">{QUESTION_TYPES.length}</dd>
              </div>
            </dl>
          </div>

          <div className="relative min-w-0">
            <div className="surface-card overflow-hidden rounded-3xl border shadow-theme-xl">
              <img
                src={svImage('hero-sondagem', 960, 640)}
                alt=""
                className="h-52 w-full object-cover sm:h-64"
                loading="eager"
              />
              <div className="p-6">
                <p className="text-xs font-medium tracking-wide text-brand-500 uppercase">
                  {t('home.hero.previewEyebrow')}
                </p>
                <p className="mt-2 text-base font-semibold text-heading">
                  {highlight ? highlight.survey.title : t('home.hero.previewFallback')}
                </p>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div className="h-full w-2/3 rounded-full bg-brand-500" />
                </div>
                <p className="mt-2 text-xs text-muted">{t('home.hero.previewProgress')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tipos de pergunta */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">{t('home.types.eyebrow')}</p>
          <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.types.title')}</h2>
          <p className="mt-3 text-muted">{t('home.types.subtitle')}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {QUESTION_TYPES.map((type) => (
            <div key={type} className="surface-card min-w-0 rounded-2xl border p-5 transition hover:shadow-theme-md">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: QUESTION_COLOR[type] }}
              >
                <IconBase name={QUESTION_ICON[type]} size={19} />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-heading">{t(`questionTypes.${type}`)}</h3>
              <p className="mt-1 text-xs text-muted">{t(`questionTypeHints.${type}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section className="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">{t('home.steps.eyebrow')}</p>
            <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.steps.title')}</h2>
          </div>
          <ol className="mt-8 grid gap-6 lg:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step} className="surface-card min-w-0 rounded-2xl border p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-heading">{t(`home.steps.${step}.title`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`home.steps.${step}.desc`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Modelos prontos */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">
              {t('home.templates.eyebrow')}
            </p>
            <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.templates.title')}</h2>
            <p className="mt-3 text-muted">{t('home.templates.subtitle')}</p>
          </div>
          <Link
            to="/modelos"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400"
          >
            {t('home.templates.all')}
            <IconBase name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => navigate(`/modelos#${template.slug}`)}
              className="surface-card min-w-0 rounded-2xl border p-5 text-left transition hover:shadow-theme-md"
            >
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: template.color }}
              >
                <IconBase name={template.icon} size={19} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-heading">{template.name}</h3>
              <p className="mt-1.5 text-sm text-muted">{template.objective}</p>
              <p className="mt-4 text-xs text-muted">
                {t('templates.questionCount', { count: template.questions.length })}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Depoimentos */}
      <section className="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-title-sm font-bold text-heading">{t('home.testimonials.title')}</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure key={item.id} className="surface-card min-w-0 rounded-2xl border p-6">
                <IconBase name="message-circle" size={22} className="text-brand-500" />
                <blockquote className="mt-4 text-sm text-body">
                  “{t(`home.testimonials.${item.quoteKey}`)}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Avatar src={item.avatar} name={item.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-heading">{item.name}</span>
                    <span className="block truncate text-xs text-muted">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Planos */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">{t('home.plans.eyebrow')}</p>
          <h2 className="mt-2 text-title-sm font-bold text-heading">{t('home.plans.title')}</h2>
          <p className="mt-3 text-muted">{t('home.plans.subtitle')}</p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {PLANS_LIST.map((plan) => (
            <div
              key={plan.id}
              className={`surface-card flex min-w-0 flex-col rounded-2xl border p-6 ${
                plan.featured ? 'border-brand-500 shadow-theme-lg' : ''
              }`}
            >
              {plan.featured && (
                <span className="mb-3 inline-flex w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  {t('home.plans.featured')}
                </span>
              )}
              <h3 className="text-base font-semibold text-heading">{t(`home.plans.names.${plan.id}`)}</h3>
              <p className="mt-3 text-title-sm font-bold text-heading">
                {plan.priceMonthly === 0 ? t('home.plans.free') : formatCurrency(plan.priceMonthly, i18n.language)}
                {plan.priceMonthly > 0 && <span className="text-sm font-normal text-muted">{t('home.plans.perMonth')}</span>}
              </p>
              <p className="mt-2 text-sm text-muted">{t(`home.plans.descs.${plan.id}`)}</p>
              <ul className="mt-5 flex flex-1 flex-col gap-2">
                {plan.featureKeys.map((key) => (
                  <li key={key} className="flex items-start gap-2 text-sm text-body">
                    <IconBase name="check" size={16} className="mt-0.5 shrink-0 text-success-500" />
                    <span className="min-w-0">{t(`home.plans.features.${plan.id}.${key}`)}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/registro"
                className={`mt-6 flex h-11 items-center justify-center rounded-xl text-sm font-medium transition ${
                  plan.featured
                    ? 'bg-brand-500 text-white hover:bg-brand-600'
                    : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {t('home.plans.cta')}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-themed">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-title-sm font-bold text-heading">{t('home.faq.title')}</h2>
          <div className="mt-8 flex flex-col gap-3">
            {FAQ_ITEMS.map((item) => {
              const open = openFaq === item
              return (
                <div key={item} className="surface-card rounded-2xl border">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : item)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="min-w-0 text-sm font-medium text-heading">{t(`home.faq.${item}.q`)}</span>
                    <IconBase
                      name="chevron-down"
                      size={18}
                      className={`shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && <p className="px-5 pb-5 text-sm text-muted">{t(`home.faq.${item}.a`)}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
