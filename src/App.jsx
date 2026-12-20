import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ProgressProvider } from './context/ProgressContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import ImmersiveEffects from './components/ImmersiveEffects.jsx'
import PwaExperience from './components/PwaExperience.jsx'
import AppLoadingScreen from './components/AppLoadingScreen.jsx'
import WelcomeLogin from './pages/WelcomeLogin.jsx'

const Home = lazy(() => import('./pages/Home.jsx'))
const Explorer = lazy(() => import('./pages/Explorer.jsx'))
const Systems = lazy(() => import('./pages/Systems.jsx'))
const SystemDetail = lazy(() => import('./pages/SystemDetail.jsx'))
const Learning = lazy(() => import('./pages/Learning.jsx'))
const Animations = lazy(() => import('./pages/Animations.jsx'))
const Quiz = lazy(() => import('./pages/Quiz.jsx'))
const Progress = lazy(() => import('./pages/Progress.jsx'))
const Diseases = lazy(() => import('./pages/Diseases.jsx'))
const About = lazy(() => import('./pages/About.jsx'))

function Fallback() {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
    </div>
  )
}

function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()
  return user ? <Outlet /> : <Navigate to="/welcome" replace state={{ from: location }} />
}

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AuthProvider>
          <ImmersiveEffects />
          <PwaExperience />
          <AppLoadingScreen />
          <Routes>
            <Route path="welcome" element={<WelcomeLogin />} />
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route
                  index
                  element={
                    <Suspense fallback={<Fallback />}>
                      <Home />
                    </Suspense>
                  }
                />
                <Route path="explorer" element={<Suspense fallback={<Fallback />}><Explorer /></Suspense>} />
                <Route path="systems" element={<Suspense fallback={<Fallback />}><Systems /></Suspense>} />
                <Route path="systems/:systemId" element={<Suspense fallback={<Fallback />}><SystemDetail /></Suspense>} />
                <Route path="learn" element={<Suspense fallback={<Fallback />}><Learning /></Suspense>} />
                <Route path="animations" element={<Suspense fallback={<Fallback />}><Animations /></Suspense>} />
                <Route path="quiz" element={<Suspense fallback={<Fallback />}><Quiz /></Suspense>} />
                <Route path="progress" element={<Suspense fallback={<Fallback />}><Progress /></Suspense>} />
                <Route path="diseases" element={<Suspense fallback={<Fallback />}><Diseases /></Suspense>} />
                <Route path="about" element={<Suspense fallback={<Fallback />}><About /></Suspense>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ProgressProvider>
  )
}
