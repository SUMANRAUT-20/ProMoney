import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { authFailure } from '../auth/authValidation';

// Lazy: the demo kit is the heaviest part of the landing page; the
// hero copy paints first and the phone demo streams in after.
const HomeDemo = lazy(() => import('./demo/HomeDemo'));
import HeroSatellites from './HeroSatellites';
import LandingLogin from './LandingLogin';
import { useLandingLanguage } from './landingI18n';
import { CURRENCIES } from '../../utils/currencies';
import { SUPPORTED_UI_LANGUAGES, UI_LANGUAGE_NAMES, RTL_UI_LANGUAGES } from '../../i18n/translations';
import { FAQ, NidhiTeaser, ProofStrip, Statement, StatBand, Tagline, UseCases } from './LandingContent';
import './landing.css';
import './landingSections.css';

function DemoEntry({ onError }) {
  const started = useRef(false);
  const { loginDemo, isCheckingSession } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (started.current || isCheckingSession) return;
    started.current = true;
    loginDemo().then(() => navigate('/home', { replace: true })).catch(onError);
  }, [isCheckingSession, loginDemo, navigate, onError]);
  return null;
}

function Hero({ demo, t }) {
  return (
    <section className="landing-hero landing-shell" aria-labelledby="landing-title">
      <div className="landing-hero-copy">
        <h1 id="landing-title">{t('land.heroTitle')}</h1>
        <p>{t('land.heroLead')}</p>
        {demo}
        <p className="landing-caption">{t('land.heroCaption')}</p>
      </div>
      <div className="landing-hero-scene">
        <HeroSatellites />
        <Suspense fallback={null}>
          <HomeDemo />
        </Suspense>
      </div>
    </section>
  );
}

function FinalCall({ demo, t }) {
  return (
    <section className="landing-final landing-shell" aria-labelledby="landing-final-title" data-landing-reveal>
      <div>
        <h2 id="landing-final-title">{t('land.finalTitle')}</h2>
        <p>{t('land.finalLead')}</p>
        {demo}
      </div>
      <div className="landing-qr" aria-label={t('land.qrAria')}>{'{{approved QR image}}'}</div>
    </section>
  );
}

export default function LandingPage({ sessionAvailable }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginSignup, setLoginSignup] = useState(false);
  const [demo, setDemo] = useState(null);
  const page = useRef(null);
  const demoPending = Boolean(demo && !demo.error);
  const { language, setLanguage, currency, setCurrency, t } = useLandingLanguage();

  const demoButton = (source) => (
    <>
      <button type="button" className="landing-demo-link" disabled={demoPending} onClick={() => setDemo({ source })}>
        {demoPending && demo.source === source ? t('land.demoOpening') : t('land.demoTry')} <span aria-hidden="true">↗</span>
      </button>
      {demo?.source === source && demo.error && <p role="status">{demo.error}</p>}
    </>
  );
  const authActions = (
    <>
      {loginOpen && <LandingLogin signup={loginSignup} onClose={() => setLoginOpen(false)} />}
      {demoPending && <DemoEntry onError={(error) => setDemo({ ...demo, error: authFailure(error, t) })} />}
    </>
  );

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t('land.docTitle');
    const previousDir = document.documentElement.dir;
    document.documentElement.dir = RTL_UI_LANGUAGES.includes(language) ? 'rtl' : 'ltr';
    return () => {
      document.title = previousTitle;
      document.documentElement.dir = previousDir;
    };
  }, [t]);

  useLayoutEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.dataset.landingReveal = 'visible';
        observer.unobserve(target);
      }
    }, { threshold: 0.15 });
    page.current.querySelectorAll('[data-landing-reveal]').forEach((node) => {
      node.dataset.landingReveal = 'waiting';
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-root" ref={page}>
      <a className="landing-skip" href="#landing-content">{t('land.skip')}</a>
      <header className="landing-header landing-shell">
        <span className="landing-brand"><img src="/promoney-symbol.webp" width="68" height="68" alt="" /> ProMoney</span>
        <nav className="landing-nav" aria-label={t('land.navAria')}>
          <select className="landing-lang" aria-label={t('land.currencyAria')} value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>
            ))}
          </select>
          <select className="landing-lang" aria-label={t('land.languageAria')} value={language} onChange={(e) => setLanguage(e.target.value)}>
            {SUPPORTED_UI_LANGUAGES.map((code) => (
              <option key={code} value={code}>{UI_LANGUAGE_NAMES[code]}</option>
            ))}
          </select>
          <button className="landing-login-link" type="button" disabled={demoPending} onClick={() => { setLoginSignup(false); setLoginOpen(true); }}>{t('land.login')} <span aria-hidden="true">↗</span></button>
          <button className="landing-signup-btn" type="button" disabled={demoPending} onClick={() => { setLoginSignup(true); setLoginOpen(true); }}>{t('land.signup')}</button>
        </nav>
      </header>
      <main id="landing-content" tabIndex={-1}>
        <Hero demo={demoButton('hero')} t={t} />
        <StatBand t={t} />
        <Statement t={t} />
        <UseCases t={t} />
        <Tagline t={t} />
        <NidhiTeaser t={t} />
        <ProofStrip t={t} />
        <FAQ t={t} />
        <FinalCall demo={demoButton('final')} t={t} />
      </main>
      <footer className="landing-footer landing-shell">ProMoney</footer>
      {(loginOpen || demoPending) && (sessionAvailable ? authActions : <AuthProvider>{authActions}</AuthProvider>)}
    </div>
  );
}
