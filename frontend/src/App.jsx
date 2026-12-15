import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { FinanceProvider } from './context/FinanceContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './features/auth/ProtectedRoute';
import AuthView from './features/auth/AuthView';
import { storedLanguage } from './features/landing/landingI18n';
import { translations } from './i18n/translations';

const LandingPage = lazy(() => import('./features/landing/LandingPage'));
const WorkspaceLayout = lazy(() => import('./components/layout/WorkspaceLayout'));

function LandingEntry({ sessionAvailable = false }) {
  return <Suspense fallback={null}><LandingPage sessionAvailable={sessionAvailable} /></Suspense>;
}

function RootEntry() {
  const { user, isCheckingSession } = useAuth();
  if (isCheckingSession) return <p className="loading-state" role="status">{translations[storedLanguage()]?.['auth.checking'] ?? translations.en['auth.checking']}</p>;
  return <ResolvedRootEntry signedIn={Boolean(user)} />;
}

function ResolvedRootEntry({ signedIn }) {
  // The auth view needs to show its confirmation before it navigates.
  const [startedSignedIn] = useState(signedIn);
  return startedSignedIn ? <Navigate to="/home" replace /> : <LandingEntry sessionAvailable />;
}

function AuthRoute({ signup }) {
  const [params] = useSearchParams();
  if (!signup && params.get('view') === 'welcome') return <Navigate to="/" replace />;
  return <main className="pm-auth-page"><AuthView signup={signup} /></main>;
}

function AppRoutes() {
  return (
    <FinanceProvider>
      <Routes>
        <Route path="/login" element={<AuthRoute />} />
        <Route path="/register" element={<AuthRoute signup />} />
        <Route path="/*" element={<ProtectedRoute><Suspense fallback={null}><WorkspaceLayout /></Suspense></ProtectedRoute>} />
      </Routes>
    </FinanceProvider>
  );
}

function SessionRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/*" element={<AppRoutes />} />
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/landing" element={<LandingEntry />} />
        <Route path="/*" element={<SessionRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}
