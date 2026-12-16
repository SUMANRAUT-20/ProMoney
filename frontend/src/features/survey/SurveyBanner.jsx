import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { useLaboConversation } from '../../context/LaboConversationContext';
import { SURVEY_URL, countSurveySecond, markSurveyDone } from './survey';
import './survey.css';

export default function SurveyBanner({ userId }) {
  const { t } = useFinance();
  const { busy } = useLaboConversation();
  const [status, setStatus] = useState('waiting');

  useEffect(() => {
    if (status !== 'waiting') return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && countSurveySecond(userId)) setStatus('due');
    }, 1000);
    return () => clearInterval(timer);
  }, [status, userId]);

  if (status !== 'due' || busy) return null;

  const close = () => {
    markSurveyDone();
    setStatus('done');
  };

  return (
    <aside className="card survey-banner" role="status">
      <p>{t('survey.question')}</p>
      <div>
        <a className="btn primary compact" href={SURVEY_URL} target="_blank" rel="noopener noreferrer" onClick={close}>
          {t('survey.take')}
        </a>
        <button type="button" className="btn secondary compact" onClick={close}>{t('survey.later')}</button>
      </div>
    </aside>
  );
}
