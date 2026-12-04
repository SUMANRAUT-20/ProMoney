import { ChartNoAxesColumn, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProgressBar } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { formatMonth, money } from '../../utils/formatters';
import { accountGroup } from '../accounts/AccountFormModal';

export function AccountRows({ accounts }) {
  const { t } = useFinance();
  if (accounts.length === 0) {
    return <span className="muted">{t('home.noAccountsYet')}</span>;
  }

  return (
    <div className="recent-list">
      {accounts.map((account) => (
        <div className="recent-row" key={account.id}>
          <span className="icon-tile" aria-hidden="true"><Wallet size={16} /></span>
          <div>
            <strong>{account.name}</strong>
            <small>{t(accountGroup(account).labelKey)}</small>
          </div>
          <div className="recent-amount">
            <strong>{account.cardCredit ? t('home.creditAmount', { amount: money(account.cardCredit) }) : money(account.liveBalance)}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AccountsCard({ accounts }) {
  const { t } = useFinance();
  return (
    <section className="section-card card home-accounts" aria-labelledby="home-accounts-title">
      <div className="section-title">
        <h2 id="home-accounts-title">{t('home.accounts')}</h2>
        <Link className="text-action" to="/my-accounts">{t('home.viewAccounts')}</Link>
      </div>
      <AccountRows accounts={accounts} />
    </section>
  );
}

export function SpendingActivity({ series }) {
  const { t } = useFinance();
  const chartMax = Math.max(0, ...series.map(({ expense }) => expense));

  return (
    <section className="section-card card home-activity" aria-labelledby="home-activity-title">
      <div className="section-title">
        <h2 id="home-activity-title">{t('home.spendingActivity')}</h2>
        <span className="icon-tile" aria-hidden="true"><ChartNoAxesColumn size={17} /></span>
      </div>
      <p className="muted small">{t('home.netExpensesByMonth')}</p>
      {series.length === 0 ? (
        <p className="home-activity-empty muted">{t('home.recordToSeeActivity')}</p>
      ) : (
        <ul className="home-activity-chart">
          {series.map(({ month, expense }) => (
            <li key={month}>
              <div className="home-activity-label">
                <time dateTime={month}>{formatMonth(month)}</time>
                <strong>{money(expense)}</strong>
              </div>
              <div aria-hidden="true"><ProgressBar current={expense} target={chartMax} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
