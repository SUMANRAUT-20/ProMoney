import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { isCardPaymentDestination, isCardPaymentSource } from '../../utils/financeMath';
import { isValidISODate, parseWholeYen, todayISO } from '../../utils/formatters';
import AccountFormModal from '../accounts/AccountFormModal';
import TransactionCategoryPicker from './TransactionCategoryPicker';

export default function TransactionFormModal({ transaction, onClose }) {
  const { accounts, categories, addAccount, addTransaction, editTransaction, t } = useFinance();
  const firstCategory = (kind) => categories.find((category) => category.kind === kind)?.id ?? '';
  const [form, setForm] = useState(() => ({
    kind: transaction?.kind ?? 'expense',
    amount: transaction ? String(transaction.amount) : '',
    category_id: String(transaction ? transaction.category_id ?? '' : firstCategory('expense')),
    account_id: String(transaction?.account_id ?? accounts[0]?.id ?? ''),
    to_account_id: String(transaction?.to_account_id ?? ''),
    transaction_date: transaction?.transaction_date ?? todayISO(),
    note: transaction?.note ?? transaction?.title ?? '',
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [accountFormOpen, setAccountFormOpen] = useState(false);
  const accountPicker = useRef(null);
  const isPayment = form.kind === 'card_payment';
  const sources = accounts.filter(isCardPaymentSource);
  const cards = accounts.filter(isCardPaymentDestination);
  const accountChoices = isPayment ? sources : accounts;
  const kinds = transaction?.kind === 'card_payment' ? [] : ['expense', 'income', 'card_payment'];
  const allowUncategorized = Boolean(transaction && !transaction.category_id);
  const canAddAccount = !transaction && !isPayment;
  const noteLimit = transaction ? 255 : 120;

  function change(patch) {
    setForm((current) => ({ ...current, ...patch }));
    setError('');
  }

  function closeAccountForm() {
    setAccountFormOpen(false);
    requestAnimationFrame(() => accountPicker.current?.focus());
  }

  function selectKind(kind) {
    let accountId = form.account_id;
    if (kind === 'card_payment' && !sources.some((account) => String(account.id) === accountId)) {
      accountId = String(sources[0]?.id ?? '');
    }
    change({ kind, category_id: String(firstCategory(kind)), account_id: accountId });
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;
    if (!isPayment && !['income', 'expense'].includes(form.kind)) return setError(t('tx.errType'));
    const amount = parseWholeYen(form.amount);
    if (amount === null) return setError(t('tx.errAmount'));
    if (!isValidISODate(form.transaction_date)) return setError(t('tx.errDate'));
    const category = categories.find((item) => String(item.id) === form.category_id && item.kind === form.kind);
    if (!isPayment && !category && !(allowUncategorized && form.category_id === '')) {
      return setError(t('tx.errCategory'));
    }
    if ((isPayment || accounts.length > 0) && !accountChoices.some((item) => String(item.id) === form.account_id)) {
      return setError(isPayment ? t('tx.errPayFrom') : t('tx.errAccount'));
    }
    if (isPayment && !cards.some((item) => String(item.id) === form.to_account_id)) {
      return setError(t('tx.errPayTo'));
    }
    const note = form.note.trim() || (isPayment ? 'Card payment' : '');
    if ((!note && !transaction?.title) || note.length > noteLimit) {
      return setError(t('tx.errNote', { limit: noteLimit }));
    }

    setSaving(true);
    try {
      const payload = {
        kind: form.kind, amount, transaction_date: form.transaction_date, note,
        category_id: isPayment ? null : category?.id ?? null,
        category_name: isPayment ? null : category?.name ?? null,
        account_id: form.account_id || null,
        to_account_id: isPayment ? form.to_account_id : null,
      };
      if (transaction) await editTransaction(transaction.id, payload);
      else await addTransaction(payload);
      onClose();
    } catch (err) {
      setError(err.message || t('tx.errSave'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Modal title={transaction ? t('tx.editTitle') : t('tx.recordOne')} inactive={accountFormOpen} onClose={() => !saving && onClose()}>
        <form className="form" onSubmit={handleSave} noValidate>
          {!transaction && <p className="muted small" style={{ margin: 0 }}>{t('tx.hurryPrefix')} <Link to="/labo">{t('tx.tellNidhi')}</Link> {t('tx.hurrySuffix')}</p>}
          {kinds.length > 0 && (
            <div className="segmented">
              {kinds.map((kind) => (
                <button key={kind} type="button" aria-pressed={form.kind === kind} style={{ flex: 1 }} className={form.kind === kind ? 'selected' : ''} onClick={() => selectKind(kind)}>
                  {{ expense: t('tx.expense'), income: t('tx.income'), card_payment: t('tx.cardPayment') }[kind]}
                </button>
              ))}
            </div>
          )}
          <div className="form-row">
            <label>
              {t('tx.amountJpy')}
              <input type="number" min="1" step="1" value={form.amount} placeholder={t('tx.amountPlaceholder')} onChange={(event) => change({ amount: event.target.value })} required />
            </label>
            <label>
              {t('tx.date')}
              <input type="date" value={form.transaction_date} onChange={(event) => change({ transaction_date: event.target.value })} required />
            </label>
          </div>
          <div className="form-row">
            {isPayment ? (
              <label>
                {t('tx.payTo')}
                <select name="to_account_id" value={form.to_account_id} onChange={(event) => change({ to_account_id: event.target.value })} required>
                  <option value="">{t('tx.selectCardAccount')}</option>
                  {cards.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                </select>
              </label>
            ) : (
              <TransactionCategoryPicker key={form.kind} kind={form.kind} value={form.category_id}
                allowUncategorized={allowUncategorized}
                onChange={(categoryId) => {
                  setForm((current) => current.kind === form.kind ? { ...current, category_id: categoryId } : current);
                  setError('');
                }}
              />
            )}
            <label>
              {isPayment ? t('tx.payFrom') : t('tx.account')}
              <select ref={accountPicker} name="account_id" value={form.account_id} disabled={!canAddAccount && accountChoices.length === 0}
                onChange={(event) => {
                  const accountId = event.target.value;
                  if (accountId === '__new__') return setAccountFormOpen(true);
                  change({ account_id: accountId });
                }}
              >
                {accountChoices.length === 0 && <option value="">{isPayment ? t('tx.addAssetFirst') : t('tx.unassignedAddFirst')}</option>}
                {accountChoices.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                {canAddAccount && <option value="__new__">{t('tx.newAccount')}</option>}
              </select>
            </label>
          </div>
          <label>
            {t('tx.note')}
            <input type="text" value={form.note} maxLength={noteLimit} placeholder={isPayment ? t('tx.cardPayment') : t('tx.notePlaceholder')} onChange={(event) => change({ note: event.target.value })} required={!isPayment && !transaction?.title} />
          </label>
          {error && <p className="negative" role="alert" style={{ margin: 0 }}>{error}</p>}
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={onClose} disabled={saving}>{t('common.cancel')}</button>
            <button className="btn primary" type="submit" disabled={saving}>{transaction ? t('common.saveChanges') : t('tx.recordOne')}</button>
          </div>
        </form>
      </Modal>
      {accountFormOpen && (
        <AccountFormModal focusKind onClose={closeAccountForm} onSave={async (values, uiDetails) => {
          const account = await addAccount(values, uiDetails);
          change({ account_id: String(account.id) });
          closeAccountForm();
        }} />
      )}
    </>
  );
}
