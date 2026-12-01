import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { apiClient } from '../../services/api';
import { money } from '../../utils/formatters';

function PayoffResult({ label, result }) {
  const { t } = useFinance();
  return (
    <section className="section-card card loan-result">
      <h3>{label}</h3>
      <p>{t('loans.priority', { order: result.priority.join(' → ') })}</p>
      {result.months === null ? <p>{t('loans.noPayoff')}</p> : (
        <dl>
          <dt>{t('loans.monthsToFree')}</dt><dd>{result.months}</dd>
          <dt>{t('loans.totalInterest')}</dt><dd>{money(result.totalInterest)}</dd>
          <dt>{t('loans.payoffOrder')}</dt><dd>{result.payoffOrder.join(' → ')}</dd>
        </dl>
      )}
    </section>
  );
}

function DebtFields({ debt, busy }) {
  const { t } = useFinance();
  return (
    <fieldset className="form-row loan-terms">
      <legend>{t('loans.owed', { name: debt.name, amount: money(debt.balance) })}</legend>
      <label>{t('loans.apr')}
        <input name={`apr-${debt.id}`} type="number" min="0" max="1000" step="any"
          defaultValue={debt.apr ?? ''} placeholder={t('loans.unknown')} required disabled={busy} />
      </label>
      <label>{t('loans.monthlyPayment')}
        <input name={`payment-${debt.id}`} type="number" min="0" step="1"
          defaultValue={debt.monthlyPayment ?? ''} placeholder={t('loans.unknown')} required disabled={busy} />
      </label>
    </fieldset>
  );
}

export default function LoansView() {
  const { t } = useFinance();
  const [debts, setDebts] = useState(null);
  const [payoff, setPayoff] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient.getLoans().then(({ data }) => {
      if (active) setDebts(data.debts);
    }).catch((err) => {
      if (active) setError(err.message);
    });
    return () => { active = false; };
  }, []);

  const activeDebts = (debts ?? []).filter(({ balance }) => balance > 0);
  async function calculate(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const terms = Object.fromEntries(activeDebts.map(({ id }) => [
      id, { apr: fields.get(`apr-${id}`), monthlyPayment: fields.get(`payment-${id}`) },
    ]));
    setBusy(true);
    setError('');
    setPayoff(null);
    try {
      const { data } = await apiClient.calculateLoanPayoff({ monthlyBudget: fields.get('monthlyBudget'), terms });
      setDebts(data.debts);
      setPayoff(data.payoff);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading title={t('loans.title')} subtitle={t('loans.subtitle')} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {!debts && !error && <p className="loading-state" role="status">{t('loans.loading')}</p>}
      {debts?.length === 0 && <p className="section-card card">{t('loans.addLiabilityPre')} <Link className="text-action" to="/my-accounts">{t('loans.myAccounts')}</Link> {t('loans.addLiabilityPost')}</p>}
      {debts?.length > 0 && (
        <section className="section-card card">
          <h2>{t('loans.liabilityAccounts')}</h2>
          <ul className="loan-list">
            {debts.map((debt) => <li key={debt.id}>{debt.name} · {t('loans.owedAmount', { amount: money(debt.balance) })} ·
              {' '}{debt.apr === null ? t('loans.aprUnknown') : t('loans.aprValue', { apr: debt.apr })} ·
              {' '}{debt.monthlyPayment === null ? t('loans.paymentUnknown') : t('loans.perMonth', { amount: money(debt.monthlyPayment) })}</li>)}
          </ul>
        </section>
      )}
      {activeDebts.length > 0 && (
        <section className="section-card card">
          <h2>{t('loans.planner')}</h2>
          <p className="muted">{t('loans.plannerDesc')}</p>
          <form className="form" onSubmit={calculate} onChange={() => setPayoff(null)}>
            {activeDebts.map((debt) => <DebtFields key={debt.id} debt={debt} busy={busy} />)}
            <label>{t('loans.totalMonthly')}
              <input name="monthlyBudget" type="number" min="1" step="1" required disabled={busy} />
            </label>
            <div><button type="submit" className="btn primary compact" disabled={busy}>{busy ? t('loans.calculating') : t('loans.compare')}</button></div>
          </form>
        </section>
      )}
      {payoff && <div className="form-row">
        <PayoffResult label={t('loans.avalanche')} result={payoff.avalanche} />
        <PayoffResult label={t('loans.snowball')} result={payoff.snowball} />
      </div>}
    </>
  );
}
