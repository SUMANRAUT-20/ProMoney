import { useState } from 'react';
import { apiClient } from '../../services/api';
import { useFinance } from '../../context/FinanceContext';
import { SessionsCard, DangerZoneCard } from './SecurityExtras';

// Password change + sessions + danger zone, split out of
// SettingsView (Ponytail audit fix, 2026-11-30). Behavior is
// unchanged: the state and handler moved with the markup.
export default function PasswordSettings({ isDemo, profile }) {
  const { t } = useFinance();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage(null);
    if (newPassword.length < 10 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordMessage({
        kind: 'error',
        text: 'New password must be at least 10 characters and include a letter and a number.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ kind: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setSavingPassword(true);
    try {
      await apiClient.changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ kind: 'success', text: 'Password changed.' });
    } catch (err) {
      setPasswordMessage({
        kind: 'error',
        text: err.status ? err.message : 'Could not reach the ProMoney server. Password not changed.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <section className="section-card card settings-card">
        <h2>{t('set.securityTitle')}</h2>
        <p className="muted">Change the password you use to sign in with email.</p>

        {isDemo ? (
          <div className="setting-row">
            <span>Password &amp; Email</span>
            <span className="settings-readonly">
              Password and email changes are disabled for the shared Demo Account.
            </span>
          </div>
        ) : profile && !profile.has_password ? (
          <div className="setting-row">
            <span>Password</span>
            <span className="settings-readonly">
              This account uses Google sign-in — there is no password to change.
            </span>
          </div>
        ) : (
          <form onSubmit={savePassword}>
            <div className="setting-row">
              <span>Change Password</span>
              <div className="settings-stack">
                <div className="settings-field">
                  <label htmlFor="settings-current-password">Current password</label>
                  <input
                    id="settings-current-password"
                    className="settings-input"
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="settings-new-password">New password</label>
                  <input
                    id="settings-new-password"
                    className="settings-input"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="settings-confirm-password">Confirm new password</label>
                  <input
                    id="settings-confirm-password"
                    className="settings-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                <button
                  className="settings-button"
                  type="submit"
                  disabled={savingPassword || !currentPassword || !newPassword || !confirmPassword}
                >
                  Change password
                </button>
              </div>
            </div>
          </form>
        )}

        {passwordMessage && (
          <p className={`settings-message ${passwordMessage.kind}`}>{passwordMessage.text}</p>
        )}
      </section>

      <SessionsCard />
      <DangerZoneCard />
    </>
  );
}
