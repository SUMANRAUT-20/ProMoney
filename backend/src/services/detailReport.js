import { AccountModel } from '../models/accountModel.js';
import { CategoryModel } from '../models/categoryModel.js';
import { TransactionModel } from '../models/transactionModel.js';
import { getAccountTransactions, TRANSFER_KINDS } from './financeMath.js';
import { detailedAmount, detailedTotals } from './financeMathDetail.js';

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function readDetailFilters(query) {
  const { month = '', accountId = '', categoryId = '', note = '' } = query;
  const validId = (id) => typeof id === 'string' && (id === '' || (/^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))));
  if (typeof month !== 'string' || (month && !/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month))
    || !validId(accountId) || !validId(categoryId) || typeof note !== 'string' || note.trim().length > 255) {
    return null;
  }
  return { month, accountId: Number(accountId) || null, categoryId: Number(categoryId) || null, note: note.trim() };
}

export async function loadDetailReport(userId, { month, accountId, categoryId, note }) {
  const [transactions, accounts, categories] = await Promise.all([
    TransactionModel.findByUser(userId),
    AccountModel.findByUser(userId),
    CategoryModel.findByUser(userId, { seedDefaults: false }),
  ]);
  const account = accounts.find(({ id }) => id === accountId);
  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));
  const category = categoryNames.get(categoryId);
  if ((accountId && !account) || (categoryId && !category)) return null;

  const candidates = accountId ? getAccountTransactions(accountId, transactions) : transactions;
  const needle = note.toLowerCase();
  const rows = candidates.filter((tx) =>
    (!month || tx.transaction_date.startsWith(month))
    && (!categoryId || tx.category_id === categoryId)
    && (!needle || tx.note.toLowerCase().includes(needle)));
  const parts = [
    month && monthLabel.format(new Date(month + '-01T00:00:00Z')),
    account?.name, category, note && "Note '" + note + "'",
  ].filter(Boolean);

  return {
    filterLine: 'Showing: ' + (parts.join(' · ') || 'All data'),
    columns: ['Date', 'Item', 'Note', 'Amount (JPY)'],
    ...detailedTotals(rows, account, transactions, accounts),
    rows: rows.map((tx) => ({
      id: tx.id,
      date: tx.transaction_date,
      item: tx.kind === 'card_payment' ? 'Card payment'
        : TRANSFER_KINDS.includes(tx.kind) ? 'Transfer' : categoryNames.get(tx.category_id) || tx.category_name || 'Uncategorized',
      kind: tx.kind,
      note: tx.note,
      ...detailedAmount(tx, accountId),
    })),
  };
}
