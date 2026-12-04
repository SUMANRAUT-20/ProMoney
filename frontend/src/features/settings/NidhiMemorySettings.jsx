import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Modal } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { apiClient } from '../../services/api';

function memoryLabel(entry, t) {
  if (entry.section === 'facts') return entry.label;
  const key = entry.section === 'style' ? entry.key : entry.section;
  return t(`set.memory.${key}`, { name: entry.key });
}

export default function NidhiMemorySettings() {
  const { accounts, t } = useFinance();
  const [expanded, setExpanded] = useState(false);
  const [entries, setEntries] = useState(null);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiClient.getNidhiMemory().then(({ data }) => {
      if (active) setEntries(data.entries);
    }).catch((err) => {
      if (active) setError(err.message || 'set.memoryLoadFailed');
    });
    return () => { active = false; };
  }, []);

  function open(entry = null) {
    setError('');
    setPending({ entry });
  }

  async function forget() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await apiClient.forgetNidhiMemory(pending.entry);
      setEntries(data.entries);
      setPending(null);
    } catch (err) {
      setError(err.message || 'set.memoryRemoveFailed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section-card card settings-card" aria-labelledby="nidhi-memory">
      <div className="section-title">
        <div className="collapse-head">
          <button type="button" className="collapse-btn" aria-expanded={expanded}
            aria-label={t(expanded ? 'set.hideMemory' : 'set.showMemory')}
            onClick={() => setExpanded((value) => !value)}>
            {expanded ? <ChevronDown size={19} /> : <ChevronRight size={19} />}
          </button>
          <h2 id="nidhi-memory" onClick={() => setExpanded((value) => !value)}>{t('set.nidhiMemory')}</h2>
        </div>
        <button type="button" className="btn secondary" onClick={() => open()} disabled={!entries?.length}>{t('set.clearMemory')}</button>
      </div>
      {expanded && (
        <>
          {!entries && !error && <p className="muted" role="status">{t('common.loading')}</p>}
          {entries?.length === 0 && <p className="muted">{t('set.emptyMemory')}</p>}
          {entries?.map((entry) => (
            <div className="setting-row" key={`${entry.section}:${entry.key}`}>
              <div><strong>{memoryLabel(entry, t)}</strong><div>{entry.section === 'accountMap'
                ? accounts.find((account) => String(account.id) === entry.value)?.name ?? t('set.accountUnavailable')
                : entry.value}</div></div>
              <button type="button" className="btn secondary compact" onClick={() => open(entry)}
                aria-label={t('set.forgetNamed', { name: memoryLabel(entry, t) })}>{t('set.forget')}</button>
            </div>
          ))}
          {error && !pending && <p role="alert" className="negative">{t(error)}</p>}
        </>
      )}
      {pending && (
        <Modal title={t(pending.entry ? 'set.forgetDetail' : 'set.clearMemoryTitle')} onClose={() => !busy && setPending(null)}>
          <p>{pending.entry ? t('set.forgetDetailBody', { name: memoryLabel(pending.entry, t) }) : t('set.clearMemoryBody')}</p>
          {error && <p role="alert" className="negative">{t(error)}</p>}
          <div className="form-actions">
            <button type="button" className="btn secondary" disabled={busy} onClick={() => setPending(null)}>{t('common.cancel')}</button>
            <button type="button" className="btn primary" disabled={busy} onClick={forget}>{t(pending.entry ? 'set.forget' : 'set.clearMemory')}</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
