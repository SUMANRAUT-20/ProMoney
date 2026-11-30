import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from './AuthShell';
import { AuthField, AuthNotice } from './AuthControls';
import { apiClient } from '../../services/api';
import { useFinance } from '../../context/FinanceContext';

// Forgot password (Arpan, 2026-11-30): step 1 asks for the account
// email and requests a 6-digit code (the API always answers the
// same way, so nothing leaks); step 2 takes the code and the new
// password. The code arrives by email when SMTP is configured on
// the backend — during development the backend prints it to its
// console instead.
export default function ForgotPasswordView() {
  const { t } = useFinance();
  const [step, setStep] = useState('email'); // email | code | done
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleRequestCode(event) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('email') || '').trim();
    setBusy(true);
    setNotice('');
    try {
      await apiClient.passwordForgot({ email: value });
      setEmail(value);
      setStep('code');
    } catch (err) {
      setNotice(err.status ? err.message : t('auth.serverUnreachable'));
    } finally {
      setBusy(false);
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (values.get('password') !== values.get('confirm_password')) {
      setNotice(t('auth.pwMismatch'));
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      await apiClient.passwordReset({
        email,
        code: String(values.get('code') || '').trim(),
        new_password: String(values.get('password') || ''),
      });
      setStep('done');
    } catch (err) {
      setNotice(err.status ? err.message : t('auth.serverUnreachable'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title={t('auth.forgotTitle')}
      subtitle={step === 'email' ? t('auth.forgotBody') : step === 'code' ? t('auth.codeSentBody') : ''}
    >
      {step === 'email' && (
        <form className="form" onSubmit={handleRequestCode}>
          <AuthField name="email" label={t('auth.email')} type="email" maxLength={255} placeholder="you@example.com" autoComplete="email" />
          <AuthNotice>{notice}</AuthNotice>
          <button type="submit" className="btn primary pm-auth-submit" disabled={busy}>
            {t('auth.sendCodeBtn')}
          </button>
        </form>
      )}
      {step === 'code' && (
        <form className="form" onSubmit={handleReset}>
          <AuthField name="code" label={t('auth.otpCode')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" placeholder="123456" />
          <AuthField name="password" label={t('auth.newPassword')} type="password" autoComplete="new-password" placeholder={t('auth.atLeast8')} />
          <AuthField name="confirm_password" label={t('auth.confirmPassword')} type="password" autoComplete="new-password" placeholder={t('auth.confirmPlaceholder')} />
          <AuthNotice>{notice}</AuthNotice>
          <button type="submit" className="btn primary pm-auth-submit" disabled={busy}>
            {t('auth.resetBtn')}
          </button>
        </form>
      )}
      {step === 'done' && (
        <>
          <p className="pm-auth-hint">{t('auth.resetDoneBody')}</p>
          <Link className="btn primary pm-auth-submit" to="/login">
            {t('auth.backToLogin')}
          </Link>
        </>
      )}
    </AuthShell>
  );
}
