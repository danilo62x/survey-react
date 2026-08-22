import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField, SelectField } from '@/components/ui/FormikField'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'

const CHANNELS = [
  { icon: 'mail', labelKey: 'contact.channels.email', value: 'contato@sondagem.com' },
  { icon: 'message-circle', labelKey: 'contact.channels.chat', value: 'Seg a sex, 9h às 18h' },
  { icon: 'clock', labelKey: 'contact.channels.sla', value: 'Resposta em até 1 dia útil' },
  { icon: 'globe', labelKey: 'contact.channels.status', value: 'status.sondagem.com' },
]

const SUBJECTS = ['demo', 'plan', 'support', 'other'] as const

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))

  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('validation.required')),
    email: Yup.string().email(t('validation.email')).required(t('validation.required')),
    subject: Yup.string(),
    message: Yup.string().min(10, t('validation.minChars', { count: 10 })).required(t('validation.required')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wider text-brand-500 uppercase">{t('contact.eyebrow')}</p>
        <h1 className="mt-2 text-title-sm font-bold text-heading sm:text-title-md">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="surface-card rounded-2xl border p-6 shadow-theme-sm md:p-8">
            <Formik
              initialValues={{ name: '', email: '', subject: '', message: '' }}
              validationSchema={schema}
              onSubmit={(_values, { resetForm }) => {
                notifySuccess(t('contact.success'))
                resetForm()
              }}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField name="name" label={t('contact.form.name')} placeholder="Ana Martins" />
                    <TextField
                      name="email"
                      label={t('contact.form.email')}
                      type="email"
                      placeholder="ana@empresa.com"
                    />
                  </div>
                  <SelectField name="subject" label={t('contact.form.subject')} hint={t('contact.form.subjectHint')}>
                    <option value="">{t('contact.form.subjectPlaceholder')}</option>
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {t(`contact.subjects.${subject}`)}
                      </option>
                    ))}
                  </SelectField>
                  <TextAreaField
                    name="message"
                    label={t('contact.form.message')}
                    rows={5}
                    placeholder={t('contact.form.messagePlaceholder')}
                    hint={t('contact.form.messageHint')}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    {t('contact.form.submit')}
                    <IconBase name="arrow-right" size={18} />
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-2">
          {CHANNELS.map((c) => (
            <div key={c.labelKey} className="surface-card flex gap-4 rounded-2xl border p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={c.icon} size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs tracking-wider text-muted uppercase">{t(c.labelKey)}</p>
                <p className="mt-1 text-sm font-medium break-words text-heading">{c.value}</p>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-dashed border-themed p-5">
            <p className="text-sm font-semibold text-heading">{t('contact.tipTitle')}</p>
            <p className="mt-2 text-sm text-muted">{t('contact.tipDesc')}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
