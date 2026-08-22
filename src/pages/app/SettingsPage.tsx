import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useSurveyStore } from '@/stores/survey'
import { LANGUAGES } from '@/i18n'

const label = 'mb-1.5 block text-sm font-medium text-heading'
const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('settings.title'))

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notifyOnResponse = useUiStore((s) => s.notifyOnResponse)
  const setNotifyOnResponse = useUiStore((s) => s.setNotifyOnResponse)
  const notify = useUiStore((s) => s.notifySuccess)
  const reset = useSurveyStore((s) => s.reset)

  const [tab, setTab] = useState(0)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [role, setRole] = useState(user?.role ?? '')
  const [org, setOrg] = useState(user?.organization ?? 'Sondagem')
  const [domain, setDomain] = useState('sondagem.com')
  const [weekly, setWeekly] = useState(true)
  const [closing, setClosing] = useState(true)

  const profileTab = (
    <div className="surface-card max-w-2xl rounded-2xl border p-5 md:p-6">
      <h2 className="text-base font-semibold text-heading">{t('settings.profile.title')}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="p-name">
            {t('settings.profile.name')}
          </label>
          <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} className={control} />
        </div>
        <div>
          <label className={label} htmlFor="p-email">
            {t('settings.profile.email')}
          </label>
          <input id="p-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={control} />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="p-role">
            {t('settings.profile.role')}
          </label>
          <input id="p-role" value={role} onChange={(e) => setRole(e.target.value)} className={control} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          updateProfile({ name, email, role })
          notify(t('settings.profile.saved'))
        }}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="check" size={16} />
        {t('common.save')}
      </button>
    </div>
  )

  const orgTab = (
    <div className="surface-card max-w-2xl rounded-2xl border p-5 md:p-6">
      <h2 className="text-base font-semibold text-heading">{t('settings.org.title')}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="o-name">
            {t('settings.org.name')}
          </label>
          <input id="o-name" value={org} onChange={(e) => setOrg(e.target.value)} className={control} />
        </div>
        <div>
          <label className={label} htmlFor="o-domain">
            {t('settings.org.domain')}
          </label>
          <input id="o-domain" value={domain} onChange={(e) => setDomain(e.target.value)} className={control} />
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">{t('settings.org.domainHint')}</p>
      <button
        type="button"
        onClick={() => {
          updateProfile({ organization: org })
          notify(t('settings.org.saved'))
        }}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="check" size={16} />
        {t('common.save')}
      </button>
    </div>
  )

  const notificationsTab = (
    <div className="surface-card max-w-2xl rounded-2xl border p-5 md:p-6">
      <h2 className="text-base font-semibold text-heading">{t('settings.notifications.title')}</h2>
      <ul className="mt-5 flex flex-col gap-3">
        {[
          {
            key: 'response',
            value: notifyOnResponse,
            set: (v: boolean) => {
              setNotifyOnResponse(v)
              notify(t('settings.saved'))
            },
          },
          { key: 'weekly', value: weekly, set: setWeekly },
          { key: 'closing', value: closing, set: setClosing },
        ].map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-4 rounded-xl border border-themed px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-heading">{t(`settings.notifications.${item.key}`)}</p>
              <p className="text-xs text-muted">{t(`settings.notifications.${item.key}Desc`)}</p>
            </div>
            <SwitchToggle checked={item.value} onChange={item.set} />
          </li>
        ))}
      </ul>
    </div>
  )

  const appearanceTab = (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="surface-card rounded-2xl border p-5 md:p-6">
        <h2 className="text-base font-semibold text-heading">{t('settings.tabs.appearance')}</h2>
        <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-themed px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-heading">{t('settings.appearance.dark')}</p>
            <p className="text-xs text-muted">{t('settings.appearance.darkDesc')}</p>
          </div>
          <SwitchToggle checked={darkMode} onChange={setDarkMode} />
        </div>

        <div className="mt-5">
          <label className={label} htmlFor="lang">
            {t('settings.appearance.language')}
          </label>
          <select
            id="lang"
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            className={control}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted">{t('settings.appearance.languageHint')}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-themed p-5 md:p-6">
        <h2 className="text-base font-semibold text-heading">{t('settings.reset.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('settings.reset.desc')}</p>
        <button
          type="button"
          onClick={() => {
            reset()
            notify(t('settings.reset.done'))
          }}
          className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="refresh-cw" size={16} />
          {t('settings.reset.action')}
        </button>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: t('settings.tabs.profile'), icon: 'user', content: profileTab },
          { label: t('settings.tabs.org'), icon: 'briefcase', content: orgTab },
          { label: t('settings.tabs.notifications'), icon: 'bell', content: notificationsTab },
          { label: t('settings.tabs.appearance'), icon: 'palette', content: appearanceTab },
        ]}
      />
    </>
  )
}
