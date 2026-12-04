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
        text: 'set.passwordRule',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ kind: 'error', text: 'auth.pwMismatch' });
      return;
    }
    setSavingPassword(true);
    try {
      await apiClient.changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ kind: 'success', text: 'set.passwordChanged' });
    } catch (err) {
      setPasswordMessage({
        kind: 'error',
        text: err.status ? err.message : 'set.passwordFailed',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <section className="section-card card settings-card">
        <h2>{t('set.securityTitle')}</h2>
        <p className="muted">{t('set.passwordHint')}</p>

        {isDemo ? (
          <div className="setting-row">
            <span>{t('set.passwordEmail')}</span>
            <span className="settings-readonly">
              {t('set.demoPassword')}
            </span>
          </div>
        ) : profile && !profile.has_password ? (
          <div className="setting-row">
            <span>{t('auth.password')}</span>
            <span className="settings-readonly">
              {t('set.googlePassword')}
            </span>
          </div>
        ) : (
          <form onSubmit={savePassword}>
            <div className="setting-row">
              <span>{t('set.changePassword')}</span>
              <div className="settings-stack">
                <div className="settings-field">
                  <label htmlFor="settings-current-password">{t('set.currentPassword')}</label>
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
                  <label htmlFor="settings-new-password">{t('auth.newPassword')}</label>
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
                  <label htmlFor="settings-confirm-password">{t('auth.confirmPassword')}</label>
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
                  {t('set.changePassword')}
                </button>
              </div>
            </div>
          </form>
        )}

        {passwordMessage && (
          <p className={`settings-message ${passwordMessage.kind}`}>{t(passwordMessage.text)}</p>
        )}
      </section>

      <SessionsCard />
      <DangerZoneCard />
    </>
  );
}
