import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ConfigProvider } from './context/ConfigContext'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { Landing } from './pages/Landing'
import { Login } from './pages/Auth/Login'
import { Register } from './pages/Auth/Register'
import { VerifyEmail } from './pages/Auth/VerifyEmail'
import { ROUTES } from './constants/routes'

// Lazy load pages for better performance
import { lazy, Suspense } from 'react'
import { Spinner, ErrorBoundary } from './components/common'

const OnboardingSources = lazy(() =>
  import('./pages/Onboarding/Sources').then((m) => ({ default: m.OnboardingSources }))
)
const OnboardingTopics = lazy(() =>
  import('./pages/Onboarding/Topics').then((m) => ({ default: m.OnboardingTopics }))
)
const OnboardingDelivery = lazy(() =>
  import('./pages/Onboarding/Delivery').then((m) => ({ default: m.OnboardingDelivery }))
)
const Dashboard = lazy(() =>
  import('./pages/Dashboard/Dashboard').then((m) => ({ default: m.Dashboard }))
)
const SettingsLayout = lazy(() =>
  import('./pages/Settings/SettingsLayout').then((m) => ({ default: m.SettingsLayout }))
)
const SettingsProfilePage = lazy(() =>
  import('./pages/Settings/SettingsProfilePage').then((m) => ({ default: m.SettingsProfilePage }))
)
const SettingsSourcesPage = lazy(() =>
  import('./pages/Settings/SettingsSourcesPage').then((m) => ({ default: m.SettingsSourcesPage }))
)
const SettingsTopicsPage = lazy(() =>
  import('./pages/Settings/SettingsTopicsPage').then((m) => ({ default: m.SettingsTopicsPage }))
)
const SettingsDeliveryPage = lazy(() =>
  import('./pages/Settings/SettingsDeliveryPage').then((m) => ({ default: m.SettingsDeliveryPage }))
)
const SettingsAccountPage = lazy(() =>
  import('./pages/Settings/SettingsAccountPage').then((m) => ({ default: m.SettingsAccountPage }))
)

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Spinner size="lg" />
  </div>
)

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ConfigProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#fff',
                  color: '#212529',
                  border: '1px solid #E9ECEF',
                  borderRadius: '8px',
                },
                success: {
                  iconTheme: {
                    primary: '#28A745',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#DC3545',
                    secondary: '#fff',
                  },
                },
              }}
            />
            <Routes>
            {/* Public routes */}
            <Route path={ROUTES.HOME} element={<Landing />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.REGISTER} element={<Register />} />
            <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmail />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route
                path={ROUTES.ONBOARDING.SOURCES}
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <OnboardingSources />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.ONBOARDING.TOPICS}
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <OnboardingTopics />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.ONBOARDING.DELIVERY}
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <OnboardingDelivery />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.DASHBOARD}
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <Dashboard />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.SETTINGS.BASE}
                element={
                  <Suspense fallback={<LoadingFallback />}>
                    <SettingsLayout />
                  </Suspense>
                }
              >
                <Route
                  index
                  element={<Navigate to={ROUTES.SETTINGS.PROFILE} replace />}
                />
                <Route
                  path="profile"
                  element={
                    <Suspense fallback={<LoadingFallback />}>
                      <SettingsProfilePage />
                    </Suspense>
                  }
                />
                <Route
                  path="sources"
                  element={
                    <Suspense fallback={<LoadingFallback />}>
                      <SettingsSourcesPage />
                    </Suspense>
                  }
                />
                <Route
                  path="topics"
                  element={
                    <Suspense fallback={<LoadingFallback />}>
                      <SettingsTopicsPage />
                    </Suspense>
                  }
                />
                <Route
                  path="delivery"
                  element={
                    <Suspense fallback={<LoadingFallback />}>
                      <SettingsDeliveryPage />
                    </Suspense>
                  }
                />
                <Route
                  path="account"
                  element={
                    <Suspense fallback={<LoadingFallback />}>
                      <SettingsAccountPage />
                    </Suspense>
                  }
                />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </ConfigProvider>
      </AuthProvider>
    </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
