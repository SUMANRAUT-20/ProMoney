import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, Pencil, Plus, ReceiptText, RotateCcw, Trash2, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Metric, Modal, PageHeading } from '../../components/ui';
import { daysBetweenISO, formatDate, isValidISODate, money, parseWholeYen, sum, todayISO } from '../../utils/formatters';
import { getBillStatus } from '../../utils/financeMath';
import { categoryLabel } from '../../i18n/categoryLabel';

const STATUS_KEYS = { overdue: 'bills.overdue', due_soon: 'bills.dueSoon', upcoming: 'bills.upcoming', paid: 'bills.paid' };

function describeDue(bill, status, today, t) {
  if (status === 'paid') return t('bills.paidDue', { date: formatDate(bill.due_date) });
  const diff = daysBetweenISO(today, bill.due_date);
  if (diff < 0) return t('bills.daysOverdue', { days: Math.abs(diff), date: formatDate(bill.due_date) });
  if (diff === 0) return t('bills.dueToday', { date: formatDate(bill.due_date) });
  return t('bills.inDays', { days: diff, date: formatDate(bill.due_date) });
}

export default function BillsView() {
  const { bills, addBill, editBill, toggleBillPaid, advanceBillCycle, removeBill, categories, t } = useFinance();
  const expenseCategories = categories.filter((c) => c.kind === 'expense');
  const defaultCategory = expenseCategories[0]?.name || 'Utilities';

  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', amount: '', due_date: todayISO(), category: defaultCategory, frequency: 'monthly', is_paid: false, notes: '',
  });

  const today = todayISO();
  const unpaidTotal = sum(bills.filter((b) => !b.is_paid), 'amount');
  const dueSoonCount = bills.filter((b) => getBillStatus(b, today) === 'due_soon').length;
  const overdueCount = bills.filter((b) => getBillStatus(b, today) === 'overdue').length;
  const paidCount = bills.filter((b) => b.is_paid).length;

  const filteredBills = bills
    .filter((b) => (filter === 'all' ? true : getBillStatus(b, today) === filter))
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  const openAdd = () => {
    setEditingBill(null);
    setForm({ name: '', amount: '', due_date: today, category: defaultCategory, frequency: 'monthly', is_paid: false, notes: '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (bill) => {
    setEditingBill(bill);
    setForm({
      name: bill.name,
      amount: String(bill.amount),
      due_date: bill.due_date,
      category: bill.category || defaultCategory,
      frequency: bill.frequency || 'monthly',
      is_paid: Boolean(bill.is_paid),
      notes: bill.notes || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const notes = form.notes.trim();
    const amount = parseWholeYen(form.amount);
    if (!name || name.length > 80) return setError(t('bills.errName'));
    if (amount === null) return setError(t('bills.errAmount'));
    if (!isValidISODate(form.due_date)) return setError(t('bills.errDueDate'));
    if (!form.category) return setError(t('bills.errCategory'));
    if (notes.length > 200) return setError(t('bills.errNotes'));

    const payload = {
      name,
      amount,
      due_date: form.due_date,
      category: form.category,
      frequency: form.frequency,
      is_paid: Boolean(form.is_paid),
      notes,
    };
    try {
      if (editingBill) await editBill(editingBill.id, payload);
      else await addBill(payload);
      setModalOpen(false);
    } catch (err) {
      setError(err.message || t('bills.errSave'));
    }
  };

  return (
    <>
      <PageHeading
        title={t('bills.title')}
        subtitle={t('bills.subtitle')}
        action={<button className="btn primary" type="button" onClick={openAdd}><Plus size={16} /> {t('bills.addBill')}</button>}
      />

      <section className="dashboard-metrics">
        <Metric accent icon={Wallet} label={t('bills.unpaidTotal')} value={money(unpaidTotal)} small={t('bills.unpaidSmall')} />
        <Metric icon={Clock3} label={t('bills.dueSoon7d')} value={dueSoonCount} small={t('bills.dueSoonSmall')} />
        <Metric icon={AlertTriangle} label={t('bills.overdue')} value={overdueCount} small={t('bills.pastDue')} />
        <Metric icon={CheckCircle2} label={t('bills.paid')} value={paidCount} small={t('bills.completedBills')} />
      </section>

      <section className="section-card card">
        <div className="section-toolbar">
          <h2>{t('bills.scheduled', { count: bills.length })}</h2>
          <div className="segmented">
            {[['all', t('common.all')], ['due_soon', t('bills.dueSoon')], ['upcoming', t('bills.upcoming')], ['overdue', t('bills.overdue')], ['paid', t('bills.paid')]].map(([val, label]) => (
              <button key={val} type="button" className={filter === val ? 'selected' : ''} onClick={() => setFilter(val)}>{label}</button>
            ))}
          </div>
        </div>

        {filteredBills.length === 0 ? (
          <EmptyState
            icon="🧾"
            title={bills.length === 0 ? t('bills.emptyTitle') : t('bills.emptyFilterTitle')}
            description={bills.length === 0 ? t('bills.emptyDesc') : t('bills.emptyFilterDesc')}
            action={
              bills.length === 0
                ? <button className="btn primary" type="button" onClick={openAdd}><Plus size={15} /> {t('bills.addFirst')}</button>
                : <button className="btn secondary" type="button" onClick={() => setFilter('all')}>{t('bills.showAll')}</button>
            }
          />
        ) : (
          <div>
            {filteredBills.map((bill) => {
              const status = getBillStatus(bill, today);
              return (
                <div key={bill.id} className="bill-row">
                  <div className="bill-icon"><ReceiptText size={18} /></div>
                  <div>
                    <div className="bill-details">
                      <strong>{bill.name}</strong>
                      <span className={`status-pill ${status}`}>{t(STATUS_KEYS[status])}</span>
                    </div>
                    <p className="muted">
                      {categoryLabel(bill.category, categories, t)} · {bill.frequency === 'one_time' ? t('bills.freqOneTime') : bill.frequency === 'yearly' ? t('bills.freqYearly') : t('bills.freqMonthly')} · {describeDue(bill, status, today, t)}
                      {bill.notes ? ` · ${bill.notes}` : ''}
                    </p>
                  </div>
                  <div className="bill-actions">
                    <strong>{money(bill.amount)}</strong>
                    <button className={`btn compact ${bill.is_paid ? 'secondary' : 'primary'}`} type="button" onClick={() => toggleBillPaid(bill.id)}>
                      <CheckCircle2 size={14} /> {bill.is_paid ? t('bills.markUnpaid') : t('bills.markPaid')}
                    </button>
                    {bill.is_paid && bill.frequency !== 'one_time' && (
                      <button className="btn secondary compact" type="button" onClick={() => advanceBillCycle(bill)}>
                        <RotateCcw size={14} /> {t('bills.nextCycle')}
                      </button>
                    )}
                    <button className="btn secondary compact" type="button" onClick={() => openEdit(bill)} aria-label={t('common.editNamed', { name: bill.name })}>
                      <Pencil size={14} /> {t('common.edit')}
                    </button>
                    <button className="btn secondary compact" type="button" onClick={() => setDeleteTarget(bill)} aria-label={t('common.deleteNamed', { name: bill.name })}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <Modal title={editingBill ? t('bills.editBill') : t('bills.addBill')} onClose={() => setModalOpen(false)}>
          <form className="form" onSubmit={handleSave} noValidate>
            <label>
              {t('bills.name')}
              <input type="text" value={form.name} maxLength={80} placeholder={t('bills.namePlaceholder')} onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }} required />
            </label>
            <div className="form-row">
              <label>
                {t('bills.amount')}
                <input type="number" min="1" step="1" value={form.amount} placeholder={t('bills.amountExample')} onChange={(e) => { setForm({ ...form, amount: e.target.value }); setError(''); }} required />
              </label>
              <label>
                {t('bills.dueDate')}
                <input type="date" value={form.due_date} onChange={(e) => { setForm({ ...form, due_date: e.target.value }); setError(''); }} required />
              </label>
            </div>
            <div className="form-row">
              <label>
                {t('bills.category')}
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {expenseCategories.map((c) => <option key={c.id} value={c.name}>{categoryLabel(c.name, categories, t)}</option>)}
                  {!expenseCategories.some((c) => c.name === form.category) && form.category && <option value={form.category}>{categoryLabel(form.category, categories, t)}</option>}
                </select>
              </label>
              <label>
                {t('bills.frequency')}
                <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                  <option value="monthly">{t('bills.freqMonthly')}</option>
                  <option value="yearly">{t('bills.freqYearly')}</option>
                  <option value="one_time">{t('bills.freqOneTime')}</option>
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                {t('bills.paymentStatus')}
                <select value={form.is_paid ? 'paid' : 'unpaid'} onChange={(e) => setForm({ ...form, is_paid: e.target.value === 'paid' })}>
                  <option value="unpaid">{t('bills.unpaid')}</option>
                  <option value="paid">{t('bills.paid')}</option>
                </select>
              </label>
              <label>
                {t('bills.noteOptional')}
                <input type="text" value={form.notes} maxLength={200} placeholder={t('bills.notePlaceholder')} onChange={(e) => { setForm({ ...form, notes: e.target.value }); setError(''); }} />
              </label>
            </div>
            {error && <p role="alert" className="negative" style={{ margin: 0 }}>{error}</p>}
            <div className="form-actions">
              <button className="btn secondary" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</button>
              <button className="btn primary" type="submit">{editingBill ? t('common.saveChanges') : t('bills.addBill')}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title={t('bills.deleteBill')} onClose={() => setDeleteTarget(null)}>
          <p>{t('bills.deletePre')} <strong>{deleteTarget.name}</strong>{t('bills.deletePost', { amount: money(deleteTarget.amount) })}</p>
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button
              className="btn primary"
              type="button"
              onClick={async () => {
                await removeBill(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              {t('bills.deleteBill')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
