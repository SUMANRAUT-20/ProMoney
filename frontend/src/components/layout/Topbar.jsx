import { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Menu } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/api';
import './topbar.css';

/**
 * Topbar — workspace currency label, live date & time, theme.
 * Displays a "Sample data" badge when the Demo Account is active (Constitution O1).
 */

const WEEKDAY_KEYS = ['top.sun', 'top.mon', 'top.tue', 'top.wed', 'top.thu', 'top.fri', 'top.sat'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDateByPreference(date, format) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  switch (format) {
    case 'DD/MM/YYYY':
      return `${dd}/${mm}/${yyyy}`;
    case 'MM/DD/YYYY':
      return `${mm}/${dd}/${yyyy}`;
    case 'DD MMM YYYY':
      return `${dd} ${MONTHS_SHORT[date.getMonth()]} ${yyyy}`;
    case 'YYYY-MM-DD':
    default:
      return `${yyyy}-${mm}-${dd}`;
  }
}

function HeaderClock({ dateFormat }) {
  const { t } = useFinance();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (n) => String(n).padStart(2, '0');
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  return (
    <div className="topbar-clock" aria-label={t('top.currentDateTime')}>
      <span className="topbar-clock-date">
        {t(WEEKDAY_KEYS[now.getDay()])}, {formatDateByPreference(now, dateFormat)}
      </span>
      <span className="topbar-clock-time">{time}</span>
    </div>
  );
}

export default function Topbar({ toggleMenu }) {
  const { isDemo, theme, setTheme, preferences, setPreferences, t } = useFinance();
  const { user, updateUser } = useAuth();

  const loadedForUserRef = useRef(null);
  useEffect(() => {
    if (!user?.id || isDemo || loadedForUserRef.current === user.id) return;
    loadedForUserRef.current = user.id;
    apiClient
      .getSettings()
      .then((payload) => {
        const { profile, preferences: saved } = payload.data;
        if (saved.theme) setTheme(saved.theme);
        setPreferences(saved);
        // Landing choices are the base: if the visitor picked a
        // language/currency on the landing and the marker has
        // not been adopted yet, they win over this snapshot.
        // FinanceContext saves them to the account and clears it.
        try {
          const landing = JSON.parse(localStorage.getItem('pm_landing_choices_v1') || 'null');
          if (landing) {
            const over = {};
            if (landing.language) over.language = landing.language;
            if (landing.currency) over.currency = landing.currency;
            if (Object.keys(over).length) setPreferences(over);
          }
        } catch {
          // Ignore storage errors
        }
        updateUser({ avatar_data_url: profile.avatar_data_url || null });
      })
      .catch(() => {
        // Backend unreachable or session expired — keep local theme/preferences.
      });
  }, [user?.id, isDemo, setTheme, setPreferences, updateUser]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (user && !isDemo) {
      apiClient.updatePreferences({ theme: next }).catch(() => {});
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-button mobile-menu"
          type="button"
          aria-label={t('top.toggleMenu')}
          onClick={toggleMenu}
        >
          <Menu size={20} />
        </button>
        <span className="topbar-title">
          {t('top.financialWorkspace', { currency: preferences.currency })}
          {isDemo && (
            <span className="neutral-badge" style={{ marginLeft: 8 }}>
              {t('top.sampleData')}
            </span>
          )}
        </span>
      </div>

      <div className="topbar-right">
        <HeaderClock dateFormat={preferences.date_format} />
        <button
          type="button"
          className="icon-button"
          aria-label={t('top.toggleTheme')}
          onClick={toggleTheme}
        >
          {theme === 'light' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>
    </header>
  );
}
