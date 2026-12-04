import { useState } from 'react';
import { AlertTriangle, CalendarDays, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Modal, PageHeading, ProgressBar } from '../../components/ui';
import { currentMonthISO, formatMonth, money, parseWholeYen, sum, todayISO } from '../../utils/formatters';
import { getBudgetStatus } from '../../utils/financeMath';
import { categoryLabel } from '../../i18n/categoryLabel';

export default function BudgetsView() {
  const { budgets, saveBudget, removeBudget, transactions, categories, t } = useFinance();
  const expenseCategories = categories.filter((c) => c.kind === 'expense');

  const [selectedMonth, setSelectedMonth] = useState(currentMonthISO);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [amountLimit, setAmountLimit] = useState('');
  const [error, setError] = useState('');

  const today = todayISO();
  const monthlyBudgets = budgets
    .filter((b) => String(b.budget_month || '').slice(0, 7) === selectedMonth)
    .map((b) => getBudgetStatus(b, transactions, today));

  const totalLimit = sum(monthlyBudgets, 'amount_limit');
  const totalSpent = sum(monthlyBudgets, 'spent_amount');
  const totalRemaining = totalLimit - totalSpent;
  const overBudgetItems = monthlyBudgets.filter((b) => b.over_budget);

  const openAdd = () => {
    const usedIds = new Set(monthlyBudgets.map((b) => String(b.category_id)));
    const firstAvailable = expenseCategories.find((c) => !usedIds.has(String(c.id)));
    setEditingBudget(null);
    setCategoryId(firstAvailable ? String(firstAvailable.id) : '');
    setAmountLimit('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (budget) => {
    setEditingBudget(budget);
    setCategoryId(String(budget.category_id));
    setAmountLimit(String(budget.amount_limit));
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) {
      return setError(t('bud.errMonth'));
    }
    const category = expenseCategories.find((c) => String(c.id) === String(categoryId));
    if (!category) return setError(t('bud.errCategory'));
    const limit = parseWholeYen(amountLimit);
    if (limit === null) return setError(t('bud.errLimit'));

    const duplicate = budgets.some(
      (b) =>
        String(b.budget_month).slice(0, 7) === selectedMonth &&
        String(b.category_id) === String(category.id) &&
        b.id !== editingBudget?.id,
    );
    if (duplicate) return setError(t('bud.errDuplicate', { name: category.name, month: formatMonth(selectedMonth) }));

    const payload = {
      category_id: category.id,
      category_name: category.name,
      budget_month: selectedMonth,
      amount_limit: limit,
    };
    try {
      await saveBudget(payload, editingBudget?.id ?? null);
      setModalOpen(false);
    } catch (err) {
      setError(err.message || t('bud.errSave'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await removeBudget(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <>
      <PageHeading
        title={t('bud.title')}
        subtitle={t('bud.subtitle')}
        action={
          <button className="btn primary" type="button" onClick={openAdd}>
            <Plus size={16} /> {t('bud.addBudget')}
          </button>
        }
      />

      {overBudgetItems.length > 0 && (
        <div className="status-banner danger" role="alert">
          <AlertTriangle size={18} color="var(--red)" />
          <div>
            <strong>
              {t('bud.overWarning')} ({overBudgetItems.length} {overBudgetItems.length === 1 ? t('bud.categoryOne') : t('bud.categoryMany')})
            </strong>
            <span>
              {overBudgetItems
                .map((b) => t('bud.exceededBy', { name: categoryLabel(b.category_name, categories, t), amount: money(Math.abs(b.remaining_amount)) }))
                .join(' · ')}
            </span>
          </div>
        </div>
      )}

      <section className="section-card card">
        <div className="section-title" style={{ marginBottom: 0 }}>
          <h2>{t('bud.period')}</h2>
          <label className="inline-editor" style={{ marginTop: 0, alignItems: 'center' }}>
            <CalendarDays size={18} />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              aria-label={t('bud.monthAria')}
            />
          </label>
        </div>
      </section>

      <section className="budget-overview card card-accent">
        <div>
          <span className="eyebrow">{t('bud.overview', { month: formatMonth(selectedMonth) })}</span>
          <h2>
            {money(totalSpent)} / {money(totalLimit)}
          </h2>
          <p className={totalRemaining < 0 ? 'negative' : ''}>
            {totalRemaining < 0
              ? t('bud.overTotal', { amount: money(Math.abs(totalRemaining)) })
              : t('bud.remainingTotal', { amount: money(totalRemaining) })}
          </p>
        </div>
        <div className="illustration-circle">
          <Wallet size={28} />
        </div>
      </section>

      {monthlyBudgets.length === 0 ? (
        <EmptyState
          icon="📊"
          title={t('bud.emptyTitle', { month: formatMonth(selectedMonth) })}
            description={t('bud.localizedEmptyDesc')}
          action={
            <button className="btn primary" type="button" onClick={openAdd}>
              <Plus size={15} /> {t('bud.addFirst')}
            </button>
          }
        />
      ) : (
        <section className="budget-grid">
          {monthlyBudgets.map((budget) => (
            <article className="budget-card card" key={budget.id}>
              <div className="budget-top">
                <h3>{categoryLabel(budget.category_name, categories, t)}</h3>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="icon-button" type="button" onClick={() => openEdit(budget)} aria-label={t('bud.editAria', { name: budget.category_name })}>
                    <Pencil size={15} />
                  </button>
                  <button className="icon-button" type="button" onClick={() => setDeleteTarget(budget)} aria-label={t('bud.deleteAria', { name: budget.category_name })}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="budget-figures">
                <strong>{money(budget.spent_amount)}</strong>
                <span>{t('common.ofAmount', { amount: money(budget.amount_limit) })}</span>
              </div>

              <ProgressBar
                current={budget.spent_amount}
                target={budget.amount_limit}
                color={budget.over_budget ? 'red' : 'green'}
              />

              <p className={budget.over_budget ? 'negative' : 'muted'} style={{ fontWeight: budget.over_budget ? 700 : 400 }}>
                {budget.over_budget
                  ? t('bud.overBy', { amount: money(Math.abs(budget.remaining_amount)), pct: budget.progress_percent })
                  : t('bud.remainingLine', { amount: money(budget.remaining_amount), pct: budget.progress_percent, pace: t(budget.over_pace ? 'bud.fastPace' : 'goals.onTrack') })}
              </p>
            </article>
          ))}
        </section>
      )}

      {modalOpen && (
        <Modal title={editingBudget ? t('bud.editBudget') : t('bud.addBudget')} onClose={() => setModalOpen(false)}>
          <form className="form" onSubmit={handleSave} noValidate>
            <label>
              {t('bud.category')}
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setError('');
                }}
                disabled={Boolean(editingBudget)}
              >
                <option value="">{t('bud.selectCategory')}</option>
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {categoryLabel(c.name, categories, t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('bud.month')}
              <input type="month" value={selectedMonth} readOnly />
            </label>
            <label>
              {t('bud.limit')}
              <input
                type="number"
                min="1"
                step="1"
                value={amountLimit}
                placeholder={t('bud.limitPlaceholder')}
                onChange={(e) => {
                  setAmountLimit(e.target.value);
                  setError('');
                }}
                required
              />
            </label>
            {error && <p role="alert" className="negative" style={{ margin: 0 }}>{error}</p>}
            <div className="form-actions">
              <button className="btn secondary" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</button>
              <button className="btn primary" type="submit">{editingBudget ? t('common.saveChanges') : t('bud.addBudget')}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title={t('bud.deleteBudget')} onClose={() => setDeleteTarget(null)}>
          <p>
            {t('bud.deletePre')} <strong>{deleteTarget.category_name}</strong>{t('bud.deletePost', { amount: money(deleteTarget.amount_limit), month: formatMonth(selectedMonth) })}
          </p>
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button className="btn primary" type="button" onClick={confirmDelete}>{t('bud.deleteBudget')}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
