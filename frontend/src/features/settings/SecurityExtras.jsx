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
      setError(err.message || 'Could not log out other devices.');
      setBusy(false);
    }
  };

  return (
    <section className="section-card card settings-card" aria-label="Sessions">
      <h2>{t('set.sessionsTitle')}</h2>
      <p className="muted">
        Signed in somewhere you no longer use? Log out of all devices at once — every
        session, including this one, ends and you will need to sign in again.
      </p>
      <div className="setting-row">
        <span>All Devices</span>
        <button
          type="button"
          className="settings-button"
          onClick={onLogoutAll}
          disabled={busy}
        >
          <LogOut size={15} /> {busy ? 'Logging out…' : 'Log out of all devices'}
        </button>
      </div>
      {error && <p className="settings-message error">{error}</p>}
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
      setError(err.message || 'Could not delete the account.');
      setBusy(false);
    }
  };

  return (
    <section
      className="section-card card settings-card danger-card"
      aria-label="Danger zone"
    >
      <h2 style={{ color: 'var(--red)' }}>{t('set.dangerTitle')}</h2>
      <p className="muted">
        Deleting your account permanently removes your profile, accounts, transactions,
        budgets, bills, goals and settings. There is no undo — download a backup first if
        you might want the data back.
      </p>
      <div className="setting-row">
        <span>Delete Account</span>
        {isDemo ? (
          <span className="settings-readonly">
            Account deletion is disabled for the shared Demo Account.
          </span>
        ) : (
          <button
            type="button"
            className="settings-button danger-button"
            onClick={() => setOpen(true)}
          >
            <Trash2 size={15} /> Delete my account
          </button>
        )}
      </div>

      {open && (
        <Modal title="Delete your account?" onClose={() => !busy && setOpen(false)}>
          <form className="form" onSubmit={onDelete} noValidate>
            <p className="muted" style={{ margin: 0 }}>
              This is permanent. Enter your password and type <strong>DELETE</strong> to
              confirm.
            </p>
            <label>
              Current password
              <input
                type="password"
                value={pw}
                onChange={(event) => setPw(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <label>
              Type DELETE
              <input
                type="text"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                placeholder="DELETE"
                required
              />
            </label>
            {error && <p className="settings-message error">{error}</p>}
            <div className="settings-control" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="settings-button"
                onClick={() => setOpen(false)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="settings-button danger-button"
                disabled={!canDelete}
              >
                {busy ? 'Deleting…' : 'Delete permanently'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
