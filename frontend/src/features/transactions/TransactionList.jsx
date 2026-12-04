import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { Amount } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { formatDate, money } from '../../utils/formatters';

const TYPE_KEYS = {
  expense: 'tx.expense', income: 'tx.income', card_payment: 'tx.cardPayment', transfer: 'tx.transfer',
  refund: 'tx.refund', reimbursement: 'tx.reimbursement', cashback: 'tx.cashback',
  adjustment: 'tx.adjustment', goal_contribution: 'goals.addSavings', goal_withdrawal: 'tx.goalWithdrawal',
};

function TransactionRow({ transaction, category, account, onEdit, onDelete }) {
  const { t } = useFinance();
  const { kind, amount, title, note } = transaction;
  const description = title || note;
  const isPayment = kind === 'card_payment';

  return (
    <li className="tx-row">
      <strong className="tx-note">{description}</strong>
      <span className="tx-category">{isPayment ? '—' : <span className="neutral-badge">{category}</span>}</span>
      <strong className="tx-amount">{isPayment ? money(amount) : <Amount amount={amount} type={kind} />}</strong>
      <div className="tx-row-meta">
        <div className="tx-details">
          <span>{account}</span>
          <span className="tx-type">{t(TYPE_KEYS[kind] ?? kind)}</span>
        </div>
        <div className="tx-row-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(transaction)} aria-label={t('common.editNamed', { name: description })}><Pencil size={15} /></button>
          <button className="icon-button" type="button" onClick={() => onDelete(transaction)} aria-label={t('common.deleteNamed', { name: description })}><Trash2 size={15} /></button>
        </div>
      </div>
    </li>
  );
}

export default function TransactionList({ transactions, getCategory, getAccount, onEdit, onDelete }) {
  const { t } = useFinance();
  const byDate = new Map();
  for (const transaction of transactions) {
    const date = formatDate(transaction.transaction_date);
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date).push(transaction);
  }

  return (
    <>
      <div className="tx-column-labels" aria-hidden="true">
        <span>{t('tx.note')}</span><span>{t('bills.category')}</span><span>{t('tx.accountType')}</span><span className="tx-amount">{t('common.amount')}</span><span>{t('common.actions')}</span>
      </div>
      {Array.from(byDate, ([date, rows], index) => (
        <section className="tx-day" key={date} aria-labelledby={`tx-day-${index}`}>
          <h2 className="tx-date" id={`tx-day-${index}`}><CalendarDays size={15} aria-hidden="true" />{date}</h2>
          <ul className="tx-rows" role="list">
            {rows.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} category={getCategory(transaction)} account={getAccount(transaction)} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
