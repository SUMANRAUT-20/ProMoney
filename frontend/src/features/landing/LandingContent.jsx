// Section copy lives in i18n/translations.js (land. keys); the
// arrays below hold translation keys, resolved with the `t`
// prop passed from LandingPage. Format-list details
// (CSV, XLSX, PDF) are not translated and stay literal.
const stats = [
  [3, 'land.stat1Label', 'CSV, XLSX, PDF'],
  [3, 'land.stat2Label', 'PDF, XLSX, CSV'],
  [2, 'land.stat3Label'],
];

const benefits = [
  ['land.ben1Title', 'land.ben1Desc'],
  ['land.ben2Title', 'land.ben2Desc'],
  ['land.ben3Title', 'land.ben3Desc'],
];

const useCases = [
  ['land.use1Title', 'land.use1Desc', 'land.use1Phase'],
  ['land.use2Title', 'land.use2Desc', 'land.use2Phase'],
  ['land.use3Title', 'land.use3Desc', 'land.use3Phase'],
];

const tagline = ['land.tag1', 'land.tag2', 'land.tag3'];

const proof = ['land.proof1', 'land.proof2', 'land.proof3'];

const questions = [
  ['land.q1', 'land.a1'],
  ['land.q2', 'land.a2'],
  ['land.q3', 'land.a3'],
  ['land.q4', 'land.a4'],
  ['land.q5', 'land.a5'],
  ['land.q6', 'land.a6'],
];

export function StatBand({ t }) {
  return (
    <section className="landing-stats" aria-label={t('land.statsAria')}>
      <dl className="landing-shell" data-landing-reveal>
        {stats.map(([value, labelKey, detail]) => (
          <div className="landing-stat" key={labelKey}>
            <dt className="landing-stat-label">{t(labelKey)}</dt>
            <dd className="landing-stat-number">
              <span className="landing-visually-hidden">{value}</span>
              <span className="landing-counter" aria-hidden="true">
                <span style={{ '--landing-count': value }}>
                  {Array.from({ length: value + 1 }, (_, digit) => <span key={digit}>{digit}</span>)}
                </span>
              </span>
            </dd>
            {detail && <dd className="landing-stat-detail">{detail}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Statement({ t }) {
  return (
    <section className="landing-section landing-shell" aria-labelledby="landing-statement" data-landing-reveal>
      <h2 id="landing-statement" className="landing-statement-title">{t('land.statementTitle')}</h2>
      <div className="landing-benefits">
        {benefits.map(([titleKey, descriptionKey]) => (
          <div key={titleKey}>
            <h3>{t(titleKey)}</h3>
            <p>{t(descriptionKey)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function UseCases({ t }) {
  return (
    <section className="landing-use-cases" aria-labelledby="landing-use-cases">
      <div className="landing-section landing-shell" data-landing-reveal>
        <h2 id="landing-use-cases">{t('land.useTitle')}</h2>
        <div className="landing-use-cards">
          {useCases.map(([titleKey, descriptionKey, phaseKey]) => (
            <article key={titleKey}>
              <p className="landing-phase">{t(phaseKey)}</p>
              <h3>{t(titleKey)}</h3>
              <p>{t(descriptionKey)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Tagline({ t }) {
  const lines = tagline.map((key) => t(key));
  return (
    <section className="landing-tagline" aria-labelledby="landing-tagline">
      <h2 id="landing-tagline" className="landing-shell" aria-label={lines.join('. ')}>
        {lines.map((line) => (
          <span key={line} className="landing-tagline-line" aria-hidden="true" data-landing-reveal>
            {line.split(' ').map((word, index) => (
              <span key={`${word}-${index}`} className="landing-word" style={{ '--landing-word-delay': (index * 90) + 'ms' }}>{word}</span>
            ))}
          </span>
        ))}
      </h2>
    </section>
  );
}

export function NidhiTeaser({ t }) {
  return (
    <section className="landing-nidhi landing-section landing-shell" aria-labelledby="landing-nidhi" data-landing-reveal>
      <div>
        <h2 id="landing-nidhi">{t('land.nidhiTitle')}</h2>
        <p>{t('land.nidhiLead')}</p>
      </div>
      <figure className="landing-chat">
        <figcaption>Nidhi <span>{t('land.chatSample')}</span></figcaption>
        <blockquote className="landing-chat-user">{t('land.chatUser')}</blockquote>
        <p className="landing-chat-reply">{t('land.chatReply')}</p>
        <div className="landing-chat-proposal">
          <p>{t('land.chatProposal')}</p>
          <dl>
            <div><dt>{t('land.chatGoal')}</dt><dd>Yamaha R1</dd></div>
            <div><dt>{t('land.chatTarget')}</dt><dd>¥2,530,000</dd></div>
          </dl>
          <span className="landing-chat-confirm">{t('land.chatConfirm')}</span>
        </div>
      </figure>
    </section>
  );
}

export function ProofStrip({ t }) {
  return (
    <section className="landing-proof" aria-label={t('land.proofAria')}>
      <ul className="landing-shell">
        {proof.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
    </section>
  );
}

export function FAQ({ t }) {
  return (
    <section className="landing-faq landing-section landing-shell" aria-labelledby="landing-faq" data-landing-reveal>
      <h2 id="landing-faq">{t('land.faqTitle')}</h2>
      <div>
        {questions.map(([titleKey, descriptionKey]) => (
          <details key={titleKey}>
            <summary>{t(titleKey)}</summary>
            <p>{t(descriptionKey)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
