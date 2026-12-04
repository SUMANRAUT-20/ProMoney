import './heroSatellites.css';

function Satellite({ type, title, t, children }) {
  return (
    <div className="landing-satellite" data-type={type}>
      <div className="landing-satellite-label"><strong>{title}</strong><span>{t('top.sampleData')}</span></div>
      {children}
    </div>
  );
}

export default function HeroSatellites({ t }) {
  return (
    <aside className="landing-satellites" aria-label={t('land.sampleCards')}>
      <Satellite type="bill" title={t('home.billsToPay')} t={t}>
        <strong className="landing-satellite-amount">¥5,280</strong>
        <p>{t('land.sampleInternet')} · {t('home.dueInMany', { days: 2 })}</p>
      </Satellite>
      <Satellite type="goal" title={t('home.savingsGoals')} t={t}>
        <div className="landing-satellite-goal">
          <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
            <circle cx="20" cy="20" r="16" />
            <circle cx="20" cy="20" r="16" pathLength="100" strokeDasharray="17 83" />
          </svg>
          <div><strong>Yamaha R1</strong><p>¥430,000 / ¥2,530,000</p></div>
        </div>
      </Satellite>
      <Satellite type="safe" title={t('land.sampleSafe')} t={t}>
        <strong className="landing-satellite-amount">¥4,750 <small>{t('home.perDay')}</small></strong>
      </Satellite>
      <Satellite type="categories" title={t('land.sampleSpending')} t={t}>
        <div className="landing-satellite-bar"><span>{t('category.Food & Dining')}</span><strong>¥1,200</strong></div>
        <div className="landing-satellite-bar"><span>{t('category.Transportation')}</span><strong>¥800</strong></div>
      </Satellite>
    </aside>
  );
}
