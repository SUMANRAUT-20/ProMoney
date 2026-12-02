import { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CURRENCIES } from '../../utils/currencies';
import { formatConvertedJpy } from '../../utils/fx';
import { moneyJpy } from '../../utils/formatters';

const RATE_CODES = ['USD', 'EUR', 'GBP', 'NPR', 'INR'];

// Live rates + converter card (Home). Display-only: it reads
// the context FX entry and never touches stored data.
export default function CurrencyConverter() {
  const { fx, refreshFx, preferences, t } = useFinance();
  const base = preferences.currency || 'JPY';
  const [amount, setAmount] = useState('10000');
  const [target, setTarget] = useState(base !== 'JPY' ? base : 'USD');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshFx(true);
    setRefreshing(false);
  };

  const result = fx ? formatConvertedJpy(Number(amount) || 0, target, fx.rates) : '—';
  const updated = fx
    ? new Date(fx.fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <section className="card fx-card" aria-label={t('fx.title')}>
      <div className="fx-head">
        <h3>{t('fx.title')}</h3>
        <button type="button" className="btn secondary compact" onClick={onRefresh} disabled={refreshing}>
          {t('fx.refresh')}
        </button>
      </div>

      {!fx ? (
        <p className="muted">{t('fx.unavailable')}</p>
      ) : (
        <>
          <div className="fx-convert">
            <label>
              <span>{t('fx.amount')}</span>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label>
              <span>{t('fx.to')}</span>
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.code}</option>
                ))}
              </select>
            </label>
            <div className="fx-result">{result}</div>
          </div>

          <h4 className="fx-rates-title">{t('fx.liveRates')}</h4>
          <ul className="fx-rates">
            {RATE_CODES.filter((code) => fx.rates[code]).map((code) => (
              <li key={code}>
                <span>{t('fx.perUnit', { code })}</span>
                <strong>{moneyJpy(1 / fx.rates[code])}</strong>
              </li>
            ))}
          </ul>

          <p className="muted small fx-note">
            {t('fx.displayNote')} {t('fx.updated', { time: updated })} · {t('fx.source')}
          </p>
        </>
      )}
    </section>
  );
}
