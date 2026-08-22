import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Site público
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const TemplatesPage = lazy(() => import('@/pages/public/TemplatesPage'))
const FillPage = lazy(() => import('@/pages/public/FillPage'))
const ThankYouPage = lazy(() => import('@/pages/public/ThankYouPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Autenticação (layout em branco)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// Área logada
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const FormsPage = lazy(() => import('@/pages/app/FormsPage'))
const BuilderPage = lazy(() => import('@/pages/app/BuilderPage'))
const ResultsPage = lazy(() => import('@/pages/app/ResultsPage'))
const TemplatesLibraryPage = lazy(() => import('@/pages/app/TemplatesLibraryPage'))
const ContactsPage = lazy(() => import('@/pages/app/ContactsPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Sondagem — Pesquisas & Formulários'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Site público */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/modelos" element={<TemplatesPage />} />
          <Route path="/f/:slug" element={<FillPage />} />
          <Route path="/f/:slug/obrigado" element={<ThankYouPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Autenticação */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* Área logada */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="formularios" element={<FormsPage />} />
          <Route path="formularios/:id" element={<BuilderPage />} />
          <Route path="formularios/:id/respostas" element={<ResultsPage />} />
          <Route path="modelos" element={<TemplatesLibraryPage />} />
          <Route path="contatos" element={<ContactsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
