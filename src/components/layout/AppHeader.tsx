import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useSurveyStore } from '@/stores/survey'
import IconBase from '@/components/ui/IconBase'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher'
import { latestResponses, surveyById } from '@/data/query'

export default function AppHeader() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const darkMode = useUiStore((s) => s.darkMode)
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const toggleSidebarMobile = useUiStore((s) => s.toggleSidebarMobile)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const surveys = useSurveyStore((s) => s.surveys)
  const responses = useSurveyStore((s) => s.responses)

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const notifRef = useRef<HTMLDivElement | null>(null)

  const notifications = useMemo(
    () =>
      latestResponses(responses, 4).map((r) => ({
        id: r.id,
        title: surveyById(surveys, r.surveyId)?.title ?? '',
        at: r.at,
        completed: r.completed,
      })),
    [responses, surveys]
  )

  const initials = useMemo(() => {
    if (!user) return '?'
    return user.name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('')
  }, [user])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const onToggleSidebar = () => {
    if (window.innerWidth < 1024) toggleSidebarMobile()
    else toggleSidebar()
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    setDropdownOpen(false)
  }

  const relative = (iso: string) => {
    const diff = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
    if (diff < 60) return t('time.minutes', { count: Math.max(1, diff) })
    if (diff < 60 * 24) return t('time.hours', { count: Math.round(diff / 60) })
    return t('time.days', { count: Math.round(diff / (60 * 24)) })
  }

  return (
    <header className="surface-header sticky top-0 z-30 flex w-full border-b">
      <div className="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            onClick={onToggleSidebar}
            aria-label={t('appNav.collapse')}
          >
            <IconBase name="menu" size={20} />
          </button>

          <Link
            to="/app/formularios?novo=1"
            className="hidden h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex"
          >
            <IconBase name="plus" size={18} />
            {t('forms.new')}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/app/modelos"
            className="hidden h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm text-muted transition hover:bg-gray-50 md:flex dark:hover:bg-gray-800"
          >
            <IconBase name="layers" size={16} />
            {t('appNav.templates')}
          </Link>
          <LanguageSwitcher />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            onClick={toggleDarkMode}
            aria-label={t('common.theme')}
          >
            <IconBase name={darkMode ? 'sun' : 'moon'} size={18} />
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
              aria-label={t('appNav.notifications')}
              onClick={() => setNotifOpen((s) => !s)}
            >
              <IconBase name="bell" size={18} />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-error-500" />
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="surface-card absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-xl border shadow-theme-lg">
                <div className="flex items-center justify-between border-b border-themed px-4 py-3">
                  <p className="text-sm font-semibold text-heading">{t('appNav.notifications')}</p>
                </div>
                <ul className="max-h-72 divide-y divide-themed overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <span
                        className={`mt-1 flex h-2 w-2 shrink-0 rounded-full ${n.completed ? 'bg-success-500' : 'bg-warning-500'}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">
                          {t(n.completed ? 'notifications.newResponse' : 'notifications.partial', { name: n.title })}
                        </p>
                        <p className="text-xs text-muted">{relative(n.at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="relative" ref={dropdownRef}>
            <button type="button" className="ml-1 flex items-center gap-3" onClick={() => setDropdownOpen((s) => !s)}>
              <span className="hidden text-right lg:block">
                <span className="block text-sm font-medium text-heading">{user?.name || t('common.guest')}</span>
                <span className="block text-xs text-muted">{user?.role || '—'}</span>
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white">
                {initials}
              </span>
              <IconBase name="chevron-down" size={16} className="text-muted" />
            </button>

            {dropdownOpen && (
              <div className="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg">
                <div className="border-b border-themed px-4 py-3">
                  <p className="truncate text-sm font-medium text-heading">{user?.name || t('common.guest')}</p>
                  <p className="truncate text-xs text-muted">{user?.email || ''}</p>
                </div>
                <ul className="py-1">
                  <li>
                    <Link
                      to="/app/configuracoes"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <IconBase name="settings" size={16} /> {t('appNav.settings')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <IconBase name="globe" size={16} /> {t('appNav.viewSite')}
                    </Link>
                  </li>
                </ul>
                <div className="border-t border-themed py-1">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
                    onClick={handleLogout}
                  >
                    <IconBase name="logout" size={16} /> {t('appNav.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
