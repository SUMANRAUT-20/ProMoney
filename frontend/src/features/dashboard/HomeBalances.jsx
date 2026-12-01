import { useState } from 'react';
import { CalendarClock, ChevronDown, ChevronUp, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { money } from '../../utils/formatters';
import { AccountRows } from './HomeActivity';

export function MoneyCard({ balance }) {
  const { t } = useFinance();
  const [showMoneyProof, setShowMoneyProof] = useState(false);

  return (
    <section
      className="section-card card card-accent home-tap-card home-money"
      aria-label={t('home.moneyYouHold')}
      onClick={() => setShowMoneyProof((v) => !v)}
    >
      <div className="home-card-head">
        <span className="eyebrow">
          <Wallet size={15} color="var(--green)" /> {t('home.moneyYouHoldSpendable')}
        </span>
        <button
          type="button"
          className="icon-button"
          aria-expanded={showMoneyProof}
          aria-label={t('home.toggleMoneyBreakdown')}
          onClick={(e) => {
            e.stopPropagation();
            setShowMoneyProof((v) => !v);
          }}
        >
          {showMoneyProof ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <div className="home-big-amount">{money(balance.spendable)}</div>

      <div className="home-sublines">
        <span>
          {t('home.realMoneyLabel')} <strong>{money(balance.realMoney)}</strong>
        </span>
        <span>
          {t('home.toPayBackLabel')} <strong>{money(balance.toPayBack)}</strong>
        </span>
      </div>

      {showMoneyProof && (
        <div className="home-proof-panel" onClick={(e) => e.stopPropagation()}>
          <strong>{t('home.engineBreakdown')}</strong>
          <AccountRows accounts={balance.accountBreakdown} />
        </div>
      )}
    </section>
  );
}

export function SafeToSpendCard({ safe }) {
  const { t } = useFinance();
  const [showSafeProof, setShowSafeProof] = useState(false);

  return (
    <section
      className="section-card card home-tap-card home-safe"
      aria-label={t('home.safeToSpendToday')}
      onClick={() => setShowSafeProof((v) => !v)}
    >
      <div className="home-card-head">
        <span className="eyebrow">
          <CalendarClock size={15} color="var(--green)" /> {t('home.safeToSpendTodayCaps')}
        </span>
        <button
          type="button"
          className="icon-button"
          aria-expanded={showSafeProof}
          aria-label={t('home.toggleSafeFormula')}
          onClick={(e) => {
            e.stopPropagation();
            setShowSafeProof((v) => !v);
          }}
        >
          {showSafeProof ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <div className="home-big-amount" style={{ color: safe.overPlan ? 'var(--red)' : 'var(--text)' }}>
        {money(safe.dailySafe)} <span className="muted" style={{ fontSize: 15, fontWeight: 500 }}>{t('home.perDay')}</span>
      </div>

      <div className="home-sublines">
        <span>
          {t('home.safeThisMonthLabel')} <strong>{money(safe.availablePool)}</strong>
        </span>
        <span>
          {t('home.daysLeftLabel')} <strong>{t('home.daysCount', { days: safe.daysLeft })}</strong>
        </span>
      </div>

      {showSafeProof && (
        <div className="home-proof-panel" onClick={(e) => e.stopPropagation()}>
          <strong>{t('home.formulaLine')}</strong>
          <div className="home-proof-row">
            <span>{t('home.spendableBalance')}</span>
            <strong>{money(safe.spendable)}</strong>
          </div>
          <div className="home-proof-row">
            <span>{t('home.incomeExpected')}</span>
            <strong>{money(safe.incomeStillExpected)}</strong>
          </div>
          <div className="home-proof-row">
            <span>{t('home.billsStillDue')}</span>
            <strong>{money(safe.billsStillDue)}</strong>
          </div>
          <div className="home-proof-row">
            <span>{t('home.goalSavingPlanRow')}</span>
            <strong>{money(safe.goalSavingPlan)}</strong>
          </div>
          <div className="home-proof-row">
            <span>{t('home.minimumBuffer')}</span>
            <strong>{money(safe.buffer)}</strong>
          </div>
          <div className="home-proof-row">
            <span>{t('home.daysLeftRow', { days: safe.daysLeft })}</span>
            <strong>{t('home.perDayAmount', { amount: money(safe.dailySafe) })}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
