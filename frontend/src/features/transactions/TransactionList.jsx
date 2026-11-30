import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { Amount } from '../../components/ui';
import { formatDate, money } from '../../utils/formatters';

function TransactionRow({ transaction, category, account, onEdit, onDelete }) {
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
          <span className="tx-type">{isPayment ? 'Card payment' : kind}</span>
        </div>
        <div className="tx-row-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(transaction)} aria-label={`Edit ${description}`}><Pencil size={15} /></button>
          <button className="icon-button" type="button" onClick={() => onDelete(transaction)} aria-label={`Delete ${description}`}><Trash2 size={15} /></button>
        </div>
      </div>
    </li>
  );
}

export default function TransactionList({ transactions, getCategory, getAccount, onEdit, onDelete }) {
  const byDate = new Map();
  for (const transaction of transactions) {
    const date = formatDate(transaction.transaction_date);
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date).push(transaction);
  }

  return (
    <>
      <div className="tx-column-labels" aria-hidden="true">
        <span>Note</span><span>Category</span><span>Account / Type</span><span className="tx-amount">Amount</span><span>Actions</span>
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
