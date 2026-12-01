import { getAccountBalance, getTransactionSummary, tokyoTodayISO, TRANSFER_KINDS, yen } from './financeMath.js';

export function detailedAmount(tx, accountId) {
  const amount = yen(tx.amount);
  const transfer = TRANSFER_KINDS.includes(tx.kind) && tx.kind !== 'card_payment';
  if (transfer && !accountId) return { amount, showPlus: false };
  const outgoing = tx.kind === 'expense' || (transfer && tx.to_account_id !== accountId)
    || (tx.kind === 'adjustment' && tx.direction === 'decrease');
  return { amount: outgoing ? -amount : amount, showPlus: !outgoing && amount > 0 };
}

export function detailedTotals(rows, account, transactions, accounts, today = tokyoTodayISO()) {
  const { income, expense, net } = getTransactionSummary(rows);
  const cashFlow = { totalIn: income, totalOut: expense, net };
  const creditCard = account && ['credit_card', 'card'].includes(account.kind);
  if (!creditCard) {
    return { cashFlow, summary: [['Total in', income], ['Total out', expense], ['Net', net]] };
  }

  let spent = 0;
  let paid = 0;
  for (const tx of rows) {
    if (tx.kind === 'expense' && tx.account_id === account.id) spent += yen(tx.amount);
    if (tx.kind === 'card_payment' && tx.to_account_id === account.id) paid += yen(tx.amount);
  }
  const owed = getAccountBalance(account, transactions, today, accounts);
  return { cashFlow, summary: [['Spent on card', spent], ['Paid', paid], ['Still owed (now)', owed]] };
}
