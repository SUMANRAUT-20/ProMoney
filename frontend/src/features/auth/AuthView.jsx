import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthForm from './AuthForm';
import { useLandingLanguage } from '../landing/landingI18n';
import './auth.css';

export default function AuthView({ signup = false, onClose }) {
  const [modalSignup, setModalSignup] = useState(signup);
  const location = useLocation();
  // The auth screens also render outside FinanceProvider (the
  // landing dialog), so the language comes from the shared
  // stored preference — the same source the landing uses.
  const { t, currency } = useLandingLanguage();
  const creating = onClose ? modalSignup : signup;
  const Heading = onClose ? 'h2' : 'h1';
  const switchLabel = creating ? t('auth.logIn') : t('auth.createAccountLink');

  return (
    <div className="pm-auth">
      <aside className="pm-auth-brand">
        <Link to="/" className="pm-auth-mark" onClick={onClose} aria-label={t('nav.proMoneyHome')}>
          <img src="/promoney-symbol.webp" width="48" height="48" alt="" />
          ProMoney
        </Link>
        <p>{t('auth.tagline')}</p>
      </aside>
      <section className="pm-auth-body">
        <header className="pm-auth-header">
          <div>
            {!onClose && <Link className="pm-auth-text-button pm-auth-back" to="/">← {t('auth.backToLanding')}</Link>}
            <Heading id="pm-auth-title">{creating ? t('auth.createTitle') : t('auth.signInTitle')}</Heading>
            <p>{creating ? t('auth.createSub') : t('auth.signInSub', { currency })}</p>
          </div>
          {onClose && <button className="pm-auth-close" type="button" aria-label={t('auth.closeLogin')} onClick={onClose}>×</button>}
        </header>
        <AuthForm key={creating} signup={creating} />
        <p className="pm-auth-switch">
          {creating ? t('auth.haveAccount') : t('auth.newHere')}{' '}
          {onClose ? (
            <button className="pm-auth-text-button" type="button" onClick={() => setModalSignup(!creating)}>{switchLabel}</button>
          ) : (
            <Link className="pm-auth-text-button" to={creating ? '/login' : '/register'} state={location.state}>{switchLabel}</Link>
          )}
        </p>
      </section>
    </div>
  );
}
