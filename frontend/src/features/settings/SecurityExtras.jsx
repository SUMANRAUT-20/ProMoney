import { useState } from 'react';
import { LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../../components/ui';
import { apiClient } from '../../services/api';

// Security extras (2026-11-30, filling out the Security tab):
// active-session control (log out everywhere — the backend bumps
// token_version, revoking every device) and the danger zone
// (permanent account deletion, password-confirmed, typed DELETE).
export function SessionsCard() {
  const { logoutAll } = useAuth();
  const { t } = useFinance();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onLogoutAll = async () => {
    setBusy(true);
    setError('');
    try {
      await logoutAll();
    } catch (err) {
      setError(err.message || 'set.logoutFailed');
      setBusy(false);
    }
  };

  return (
    <section className="section-card card settings-card" aria-label={t('set.sessionsTitle')}>
      <h2>{t('set.sessionsTitle')}</h2>
      <p className="muted">
        {t('set.sessionsHint')}
      </p>
      <div className="setting-row">
        <span>{t('set.allDevices')}</span>
        <button
          type="button"
          className="settings-button"
          onClick={onLogoutAll}
          disabled={busy}
        >
          <LogOut size={15} /> {t(busy ? 'set.loggingOut' : 'set.logoutAll')}
        </button>
      </div>
      {error && <p className="settings-message error">{t(error)}</p>}
    </section>
  );
}

export function DangerZoneCard() {
  const { isDemo, t } = useFinance();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const canDelete = pw.length > 0 && confirmText === 'DELETE' && !busy;

  const onDelete = async (event) => {
    event.preventDefault();
    if (!canDelete) return;
    setBusy(true);
    setError('');
    try {
      await apiClient.deleteAccount({ current_password: pw });
      await logout();
    } catch (err) {
      setError(err.message || 'set.deleteAccountFailed');
      setBusy(false);
    }
  };

  return (
    <section
      className="section-card card settings-card danger-card"
      aria-label={t('set.dangerTitle')}
    >
      <h2 style={{ color: 'var(--red)' }}>{t('set.dangerTitle')}</h2>
      <p className="muted">
        {t('set.deleteAccountHint')}
      </p>
      <div className="setting-row">
        <span>{t('acc.deleteAccount')}</span>
        {isDemo ? (
          <span className="settings-readonly">
            {t('set.demoDelete')}
          </span>
        ) : (
          <button
            type="button"
            className="settings-button danger-button"
            onClick={() => setOpen(true)}
          >
            <Trash2 size={15} /> {t('set.deleteMyAccount')}
          </button>
        )}
      </div>

      {open && (
        <Modal title={t('set.deleteAccountTitle')} onClose={() => !busy && setOpen(false)}>
          <form className="form" onSubmit={onDelete} noValidate>
            <p className="muted" style={{ margin: 0 }}>
              {t('set.deleteAccountConfirm', { word: 'DELETE' })}
            </p>
            <label>
              {t('set.currentPassword')}
              <input
                type="password"
                value={pw}
                onChange={(event) => setPw(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <label>
              {t('set.typeConfirm', { word: 'DELETE' })}
              <input
                type="text"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                placeholder="DELETE"
                required
              />
            </label>
            {error && <p className="settings-message error">{t(error)}</p>}
            <div className="settings-control" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="settings-button"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="settings-button danger-button"
                disabled={!canDelete}
              >
                {t(busy ? 'set.deleting' : 'set.deletePermanently')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
