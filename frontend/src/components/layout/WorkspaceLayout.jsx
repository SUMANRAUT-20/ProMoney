import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { LaboConversationProvider } from '../../context/LaboConversationContext';
import { clearLaboHistory } from '../../context/laboHistoryKey';
import { surveyEnabled } from '../../features/survey/survey';
import SurveyBanner from '../../features/survey/SurveyBanner';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

// Modular Feature Views (Locked Navigation per Constitution P5)
import DashboardView from '../../features/dashboard/DashboardView';
import TransactionsView from '../../features/transactions/TransactionsView';
import AccountsView from '../../features/accounts/AccountsView';
import BudgetsView from '../../features/budgets/BudgetsView';
import BillsView from '../../features/bills/BillsView';
import GoalsView from '../../features/goals/GoalsView';
import LoansView from '../../features/loans/LoansView';
import ReportsView from '../../features/analytics/ReportsView';
import SettingsView from '../../features/settings/SettingsView';

const LaboView = lazy(() => import('../../features/labo/LaboView'));

export default function WorkspaceLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const [chatRevision, setChatRevision] = useState(0);
  const { isDemo, resetDemoData, t } = useFinance();

  async function resetSampleData() {
    await resetDemoData();
    clearLaboHistory(user.id);
    setChatRevision((current) => current + 1);
  }

  return (
    <div className="app-shell">
      <div className={`side-layer ${menuOpen ? 'show' : ''}`}>
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </div>

      {menuOpen && (
        <button
          className="mobile-scrim"
          type="button"
          aria-label={t('nav.closeMenu')}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <Topbar toggleMenu={() => setMenuOpen((open) => !open)} />
        <main className="content" onClick={() => menuOpen && setMenuOpen(false)}>
          {isDemo && (
            <div
              className="status-banner"
              role="status"
              aria-label={t('demo.bannerAria')}
              style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
            >
              <div>
                <strong>{t('demo.bannerTitle')}</strong>
                <span>
                  {t('demo.bannerBody')}
                </span>
              </div>
              <button
                type="button"
                className="btn secondary compact"
                onClick={resetSampleData}
              >
                {t('demo.reset')}
              </button>
            </div>
          )}
          <LaboConversationProvider key={user.id + ':' + chatRevision} userId={user.id}>
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<DashboardView />} />
              <Route path="/dashboard" element={<Navigate to="/home" replace />} />
              <Route path="/transactions" element={<TransactionsView />} />
              <Route path="/my-accounts" element={<AccountsView />} />
              <Route path="/accounts" element={<Navigate to="/my-accounts" replace />} />
              <Route path="/budgets" element={<BudgetsView />} />
              <Route path="/bills" element={<BillsView />} />
              <Route path="/goals" element={<GoalsView />} />
              <Route path="/loans" element={<LoansView />} />
              <Route path="/reports-insights" element={<ReportsView />} />
              <Route path="/reports" element={<Navigate to="/reports-insights" replace />} />
              <Route path="/labo" element={
                <Suspense fallback={<p className="loading-state" role="status" style={{ width: 'fit-content' }}>{t('labo.loading')}</p>}>
                  <LaboView />
                </Suspense>
              } />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
            {surveyEnabled && !isDemo && <SurveyBanner userId={user.id} />}
          </LaboConversationProvider>
        </main>
      </div>
    </div>
  );
}
