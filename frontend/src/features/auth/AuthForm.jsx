import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthField, AuthNotice, SocialSignIn } from './AuthControls';
import { authFailure, readAuthForm } from './authValidation';
import { useLandingLanguage } from '../landing/landingI18n';

function serverField(error, signup) {
  if (signup && (error.status === 409 || error.message.startsWith('email must'))) return 'email';
  if (signup && error.message.startsWith('display_name must')) return 'last_name';
  if (error.message.startsWith('password must') || (!signup && error.status === 401)) return 'password';
  return null;
}

export default function AuthForm({ signup }) {
  const { t } = useLandingLanguage();
  const { login, register, loginDemo, isCheckingSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errors, setErrors] = useState({});
  const [issue, setIssue] = useState(null);
  const [notice, setNotice] = useState('');
  const [action, setAction] = useState('');
  const [destination, setDestination] = useState('');
  const busy = isCheckingSession || Boolean(action);

  useEffect(() => {
    if (!destination) return;
    const timer = setTimeout(() => navigate(destination, { replace: true }), 640);
    return () => clearTimeout(timer);
  }, [destination, navigate]);

  function onInput(event) {
    if (Object.keys(errors).length) {
      const next = readAuthForm(event.currentTarget, signup, t).errors;
      setErrors(Object.fromEntries(Object.keys(errors).filter((name) => next[name]).map((name) => [name, next[name]])));
    }
    const name = event.target.name;
    if (issue && (name === issue.field || (issue.field === 'password' && !signup && name === 'email'))) setIssue(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setNotice('');
    setIssue(null);
    const { errors: next, credentials, display_name } = readAuthForm(event.currentTarget, signup, t);
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      event.currentTarget.elements[first].focus();
      return;
    }

    setAction('submit');
    try {
      if (signup) await register({ ...credentials, display_name });
      else await login(credentials);
      setDestination(signup ? '/home' : location.state?.from || '/home');
    } catch (error) {
      const field = serverField(error, signup);
      if (field) setIssue({ field, message: error.message });
      else setNotice(authFailure(error, t));
      setAction('');
    }
  }

  async function demo() {
    if (busy) return;
    setNotice('');
    setIssue(null);
    setAction('demo');
    try {
      await loginDemo();
      setDestination('/home');
    } catch (error) {
      setNotice(authFailure(error, t));
      setAction('');
    }
  }

  const fieldError = (name) => errors[name] || (issue?.field === name ? issue.message : undefined);
  const submitDone = action === 'submit' && destination;
  const demoDone = action === 'demo' && destination;
  const passwordMode = signup ? 'new-password' : 'current-password';
  const submitLabels = signup
    ? { idle: t('auth.createAccount'), pending: t('auth.creatingAccount'), done: t('auth.accountCreated') }
    : { idle: t('auth.logIn'), pending: t('auth.signingIn'), done: t('auth.signedIn') };
  const submitLabel = submitDone ? submitLabels.done : action === 'submit' ? submitLabels.pending : submitLabels.idle;

  return (
    <>
      <form noValidate className="form" onSubmit={submit} onInput={onInput} aria-busy={(busy && !destination) || undefined}>
        {signup && (
          <div className="form-row">
            <AuthField name="first_name" label={t('auth.firstName')} autoComplete="given-name" placeholder={t('auth.firstName')} error={fieldError('first_name')} />
            <AuthField name="last_name" label={t('auth.lastName')} autoComplete="family-name" placeholder={t('auth.lastName')} error={fieldError('last_name')} />
          </div>
        )}
        <AuthField name="email" label={t('auth.email')} type="email" autoComplete="email" placeholder="you@example.com" error={fieldError('email')} />
        <AuthField
          name="password"
          label={t('auth.password')}
          type="password"
          autoComplete={passwordMode}
          placeholder={signup ? t('auth.atLeast8') : t('auth.enterPassword')}
          error={fieldError('password')}
        />
        {signup ? (
          <AuthField name="confirm_password" label={t('auth.confirmPassword')} type="password" autoComplete={passwordMode} placeholder={t('auth.confirmPlaceholder')} error={fieldError('confirm_password')} />
        ) : (
          <div className="pm-auth-help">
            <button type="button" className="pm-auth-text-button" onClick={() => setNotice(t('auth.resetUnavailable'))}>
              {t('auth.forgot')}
            </button>
          </div>
        )}
        <AuthNotice>{notice}</AuthNotice>
        <div className="pm-auth-actions">
          <button className="btn primary pm-auth-submit" type="submit" disabled={busy} data-confirmed={submitDone ? true : undefined}>
            <span aria-live="polite">{submitLabel}</span>
          </button>
          <button className="btn secondary pm-auth-submit" type="button" disabled={busy} onClick={demo} data-confirmed={demoDone ? true : undefined}>
            <span aria-live="polite">{demoDone ? t('auth.demoReady') : action === 'demo' ? t('auth.openingDemo') : t('auth.tryDemo')}</span>
          </button>
        </div>
      </form>
      <SocialSignIn />
    </>
  );
}
