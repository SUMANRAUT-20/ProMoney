import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Goal,
  Landmark,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings2,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { SURVEY_URL, surveyEnabled } from '../../features/survey/survey';
import nidhiIcon from '../../assets/nidhi-sidebar-icon.webp';
import './sidebar.css';

const planItems = [
  { to: '/budgets', labelKey: 'nav.budgets', icon: ChartNoAxesColumn },
  { to: '/bills', labelKey: 'nav.bills', icon: Receipt },
  { to: '/goals', labelKey: 'nav.goals', icon: Goal },
  { to: '/loans', labelKey: 'nav.loans', icon: Landmark },
];

/**
 * Sidebar Navigation — Locked per Constitution P5:
 * Home · Transactions · My Accounts · My Plans ▸ (Budgets · Bills &
 * Subscriptions · Savings Goals · Loans) · Reports & Insights ·
 * ProMoney LA-BO (with AI badge) · Settings (bottom).
 */
export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { t } = useFinance();
  const location = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const isPlanActive = planItems.some((item) => location.pathname.startsWith(item.to));
  const [plansOpen, setPlansOpen] = useState(true);

  const initials = user?.display_name
    ? user.display_name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'PM';

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    if (onNavigate) onNavigate();
  };

  return (
    <aside className="sidebar">
      <NavLink to="/home" className="brand" aria-label={t('nav.proMoneyHome')} onClick={onNavigate}>
        <img className="brand-logo" src="/promoney-symbol.webp" width="40" height="40" alt="" />
        <span>ProMoney</span>
      </NavLink>

      <nav className="nav" aria-label={t('nav.mainNavigation')}>
        <NavLink
          to="/home"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={17} strokeWidth={1.9} />
          <span>{t('nav.home')}</span>
        </NavLink>

        <NavLink
          to="/transactions"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <ArrowLeftRight size={17} strokeWidth={1.9} />
          <span>{t('nav.transactions')}</span>
        </NavLink>

        <NavLink
          to="/my-accounts"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Wallet size={17} strokeWidth={1.9} />
          <span>{t('nav.myAccounts')}</span>
        </NavLink>

        <div className="nav-group">
          <button
            type="button"
            className={`nav-item nav-group-toggle ${isPlanActive ? 'group-active' : ''}`}
            aria-expanded={plansOpen}
            onClick={() => setPlansOpen((open) => !open)}
          >
            <FolderKanban size={17} strokeWidth={1.9} />
            <span>{t('nav.myPlans')}</span>
            {plansOpen ? (
              <ChevronDown size={15} className="nav-group-chevron" />
            ) : (
              <ChevronRight size={15} className="nav-group-chevron" />
            )}
          </button>

          {plansOpen && (
            <div className="nav-subitems" role="group" aria-label={t('nav.myPlansSubmenu')}>
              {planItems.map(({ to, labelKey, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) => `nav-item nav-subitem ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} strokeWidth={1.9} />
                  <span>{t(labelKey)}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <NavLink
          to="/reports-insights"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <CreditCard size={17} strokeWidth={1.9} />
          <span>{t('nav.reports')}</span>
        </NavLink>

        <NavLink
          to="/labo"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <img className="nav-nidhi-icon" src={nidhiIcon} alt="" width={26} height={26} />
          <span>Nidhi</span>
          <span className="nav-ai-badge" aria-label={t('nav.aiFeature')}>
            AI
          </span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className={({ isActive }) => `nav-item sidebar-settings-link ${isActive ? 'active' : ''}`}
        >
          <Settings2 size={17} strokeWidth={1.9} />
          <span>{t('nav.settings')}</span>
        </NavLink>

        {user && (
          <div className="sidebar-auth-links sidebar-profile-wrap" aria-label={t('nav.account')}>
            {profileMenuOpen && (
              <div className="sidebar-profile-menu" role="menu" aria-label={t('nav.profileMenu')}>
                {surveyEnabled && (
                  <a href={SURVEY_URL} target="_blank" rel="noopener noreferrer" className="nav-item" role="menuitem" onClick={() => setProfileMenuOpen(false)}>
                    <ClipboardList size={16} strokeWidth={1.9} />
                    <span>{t('nav.survey')}</span>
                  </a>
                )}
                <button type="button" className="nav-item" role="menuitem" onClick={handleLogout}>
                  <LogOut size={16} strokeWidth={1.9} />
                  <span>{t('nav.logout')}</span>
                </button>
              </div>
            )}
            <button
              type="button"
              className="nav-item sidebar-profile"
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              aria-label={t('nav.signedInAs', { name: user.display_name })}
              title={user.email}
              onClick={() => setProfileMenuOpen((open) => !open)}
            >
              <span className="avatar" aria-hidden="true">
                {user.avatar_data_url ? (
                  <img src={user.avatar_data_url} alt="" />
                ) : (
                  initials
                )}
              </span>
              <span className="sidebar-profile-text">
                <span className="sidebar-profile-name">{user.display_name}</span>
                <span className="sidebar-profile-email">{user.email}</span>
              </span>
              <ChevronUp
                size={15}
                strokeWidth={1.9}
                className={profileMenuOpen ? 'sidebar-profile-chevron open' : 'sidebar-profile-chevron'}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
