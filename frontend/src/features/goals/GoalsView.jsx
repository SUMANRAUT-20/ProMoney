import { useState } from 'react';
import { CheckCircle2, Coins, Pencil, Plus, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Metric, Modal, PageHeading, ProgressBar } from '../../components/ui';
import {
  addMonthsISO,
  formatDate,
  formatGoalProgress,
  goalPercent,
  isValidISODate,
  money,
  parseWholeYen,
  sum,
  todayISO,
} from '../../utils/formatters';
import { calculateGoalProgress, getGoalForecast, getMonthlySavingPace } from '../../utils/financeMath';

function GoalForecastBlock({ goal, monthlyPace, today }) {
  const { t } = useFinance();
  const forecast = getGoalForecast(goal, monthlyPace, today);
  const pct = goalPercent(goal);
  const startY = 30 - Math.round(((pct ?? 0) / 100) * 22);

  return (
    <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
      <svg viewBox="0 0 220 36" width="100%" height="36" role="img" aria-label={t('goals.forecastAria')}>
        <line x1="8" y1="8" x2="212" y2="8" stroke="var(--border)" strokeDasharray="4 3" />
        {forecast.expectedDate || forecast.completed ? (
          <>
            <polyline
              fill="none"
              stroke="var(--green)"
              strokeWidth="2.2"
              points={`8,${startY} 212,8`}
            />
            <circle cx="8" cy={startY} r="3" fill="var(--green)" />
            <circle cx="212" cy="8" r="3" fill="var(--green)" />
          </>
        ) : (
          <line x1="8" y1={startY} x2="212" y2={startY} stroke="var(--red)" strokeWidth="2" strokeDasharray="3 3" />
        )}
      </svg>
      <p className="small" style={{ margin: '4px 0 0', color: forecast.completed || forecast.onTrack ? 'var(--green-dark)' : 'var(--red)' }}>
        {forecast.label === 'Set a target'
          ? t('goals.forecastSetTarget')
          : forecast.completed
            ? t('goals.forecastCompleted')
            : forecast.expectedDate
              ? t('goals.forecastEst', { date: formatDate(forecast.expectedDate), months: forecast.monthsNeeded, status: forecast.onTrack ? t('goals.onTrack') : t('goals.afterDeadline') })
              : t('goals.forecastGeneric', { label: forecast.label })}
      </p>
    </div>
  );
}

export default function GoalsView() {
  const { goals, addGoal, editGoal, contributeGoal, removeGoal, transactions, t } = useFinance();
  const today = todayISO();
  const defaultDeadline = addMonthsISO(today, 6);

  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({ title: '', target_amount: '', saved_amount: '0', target_date: defaultDeadline, monthly_plan: '10000' });
  const [error, setError] = useState('');

  const [contribGoal, setContribGoal] = useState(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribError, setContribError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const totalTarget = sum(goals, 'target_amount');
  const totalSaved = sum(goals, 'saved_amount');
  const monthlyPace = getMonthlySavingPace(transactions);
  const completedCount = goals.filter((g) => calculateGoalProgress(g).completed).length;

  const filteredGoals = goals.filter((g) => {
    const done = calculateGoalProgress(g).completed;
    if (filter === 'active') return !done;
    if (filter === 'completed') return done;
    return true;
  });

  const openAdd = () => {
    setEditingGoal(null);
    setForm({ title: '', target_amount: '', saved_amount: '0', target_date: defaultDeadline, monthly_plan: '10000' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      target_amount: String(goal.target_amount),
      saved_amount: String(goal.saved_amount),
      target_date: goal.target_date || defaultDeadline,
      monthly_plan: String(goal.monthly_plan ?? 0),
    });
    setError('');
    setModalOpen(true);
  };

  const saveGoal = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const target = parseWholeYen(form.target_amount);
    const saved = parseWholeYen(form.saved_amount, { allowZero: true });
    const plan = parseWholeYen(form.monthly_plan, { allowZero: true });
    if (!title || title.length > 80) return setError(t('goals.errName'));
    if (target === null) return setError(t('goals.errTarget'));
    if (saved === null) return setError(t('goals.errSaved'));
    if (saved > target) return setError(t('goals.errSavedExceeds'));
    if (!isValidISODate(form.target_date)) return setError(t('goals.errDeadline'));
    if (plan === null) return setError(t('goals.errPlan'));

    const payload = {
      title,
      target_amount: target,
      saved_amount: saved,
      target_date: form.target_date,
      monthly_plan: plan,
    };
    try {
      if (editingGoal) await editGoal(editingGoal.id, payload);
      else await addGoal(payload);
      setModalOpen(false);
    } catch (err) {
      setError(err.message || t('goals.errSave'));
    }
  };

  const saveContribution = async (event) => {
    event.preventDefault();
    if (!contribGoal) return;
    const amt = parseWholeYen(contribAmount);
    const remaining = Math.max(0, contribGoal.target_amount - contribGoal.saved_amount);
    if (amt === null) return setContribError(t('goals.errContribAmount'));
    if (amt > remaining) return setContribError(t('goals.errContribMax', { amount: money(remaining) }));
    try {
      await contributeGoal(contribGoal.id, amt);
      setContribGoal(null);
    } catch (err) {
      setContribError(err.message || t('goals.errContribSave'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeGoal(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || t('goals.errDelete'));
    }
  };

  return (
    <>
      <PageHeading
        title={t('goals.title')}
        subtitle={t('goals.subtitle')}
        action={
          <button className="btn primary" type="button" onClick={openAdd}>
            <Plus size={16} /> {t('goals.addGoal')}
          </button>
        }
      />

      <section className="dashboard-metrics">
        <Metric icon={Target} label={t('goals.totalTarget')} value={money(totalTarget)} small={t('goals.countGoals', { count: goals.length })} />
        <Metric accent icon={Wallet} label={t('goals.totalSaved')} value={money(totalSaved)} small={t('goals.acrossAll')} />
        <Metric icon={TrendingUp} label={t('goals.monthlyPace')} value={t('goals.perMonth', { amount: money(monthlyPace) })} small={t('goals.paceSmall')} />
        <Metric icon={CheckCircle2} label={t('goals.completed')} value={`${completedCount} / ${goals.length}`} small={t('goals.targetsReached')} />
      </section>

      <section className="section-card card">
        <div className="section-toolbar">
          <h2>{t('goals.myGoals')}</h2>
          <div className="segmented">
            {[
              ['all', t('common.all')],
              ['active', t('goals.active')],
              ['completed', t('goals.completedFilter')],
            ].map(([val, label]) => (
              <button key={val} type="button" className={filter === val ? 'selected' : ''} onClick={() => setFilter(val)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredGoals.length === 0 ? (
          <EmptyState
            icon="🎯"
            title={goals.length === 0 ? t('goals.emptyTitle') : filter === 'active' ? t('goals.emptyActive') : t('goals.emptyCompleted')}
            description={goals.length === 0 ? t('goals.emptyDesc') : t('goals.emptyFilterDesc')}
            action={
              goals.length === 0 ? (
                <button className="btn primary" type="button" onClick={openAdd}>
                  <Plus size={15} /> {t('goals.createFirst')}
                </button>
              ) : (
                <button className="btn secondary" type="button" onClick={() => setFilter('all')}>
                  {t('goals.showAll')}
                </button>
              )
            }
          />
        ) : (
          <div className="budget-grid" style={{ marginTop: 8 }}>
            {filteredGoals.map((goal) => {
              const prog = calculateGoalProgress(goal);
              const completed = prog.completed;
              const remaining = prog.remaining_amount;
              return (
                <article key={goal.id} className="budget-card card">
                  <div className="budget-top">
                    <div>
                      <h3>{goal.title}</h3>
                      <span className="muted small">
                        {t('goals.deadlinePlan', { date: formatDate(goal.target_date), amount: money(goal.monthly_plan || 0) })}
                      </span>
                    </div>
                    {completed ? <CheckCircle2 size={20} color="var(--green)" /> : <Coins size={20} color="var(--muted)" />}
                  </div>
                  <div className="budget-figures">
                    <strong>{money(goal.saved_amount)}</strong>
                    <span>{t('common.ofAmount', { amount: money(goal.target_amount) })} ({prog.progress_percent === null ? t('goals.setTarget') : formatGoalProgress(goal)})</span>
                  </div>
                  <ProgressBar current={goal.saved_amount} target={goal.target_amount} color={completed ? 'complete' : 'green'} />
                  <p className="muted">{t('goals.remaining', { amount: money(remaining) })}</p>
                  <GoalForecastBlock goal={goal} monthlyPace={monthlyPace} today={today} />
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                    {!completed && goal.target_amount > 0 && (
                      <button className="btn primary compact" type="button" onClick={() => { setContribGoal(goal); setContribAmount(''); setContribError(''); }}>
                        <Plus size={14} /> {t('goals.addSavings')}
                      </button>
                    )}
                    <button className="btn secondary compact" type="button" onClick={() => openEdit(goal)}>
                      <Pencil size={14} /> {t('common.edit')}
                    </button>
                    <button className="btn secondary compact" type="button" onClick={() => setDeleteTarget(goal)} aria-label={t('common.deleteNamed', { name: goal.title })}>
                      <Trash2 size={14} /> {t('common.delete')}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <Modal title={editingGoal ? t('goals.editGoal') : t('goals.addGoalTitle')} onClose={() => setModalOpen(false)}>
          <form className="form" onSubmit={saveGoal} noValidate>
            <label>
              {t('goals.name')}
              <input type="text" value={form.title} maxLength={80} placeholder={t('goals.namePlaceholder')} onChange={(e) => { setForm({ ...form, title: e.target.value }); setError(''); }} required />
            </label>
            <div className="form-row">
              <label>
                {t('goals.targetAmount')}
                <input type="number" min="1" step="1" value={form.target_amount} placeholder={t('goals.targetPlaceholder')} onChange={(e) => { setForm({ ...form, target_amount: e.target.value }); setError(''); }} required />
              </label>
              <label>
                {t('goals.currentSaved')}
                <input type="number" min="0" step="1" value={form.saved_amount} onChange={(e) => { setForm({ ...form, saved_amount: e.target.value }); setError(''); }} required />
              </label>
            </div>
            <div className="form-row">
              <label>
                {t('goals.deadline')}
                <input type="date" value={form.target_date} onChange={(e) => { setForm({ ...form, target_date: e.target.value }); setError(''); }} required />
              </label>
              <label>
                {t('goals.monthlyPlan')}
                <input type="number" min="0" step="1" value={form.monthly_plan} onChange={(e) => { setForm({ ...form, monthly_plan: e.target.value }); setError(''); }} required />
              </label>
            </div>
            {error && <p className="negative" role="alert" style={{ margin: 0 }}>{error}</p>}
            <div className="form-actions">
              <button className="btn secondary" type="button" onClick={() => setModalOpen(false)}>{t('common.cancel')}</button>
              <button className="btn primary" type="submit">{editingGoal ? t('common.saveChanges') : t('goals.addGoal')}</button>
            </div>
          </form>
        </Modal>
      )}

      {contribGoal && (
        <Modal title={t('goals.addSavingsTitle', { title: contribGoal.title })} onClose={() => setContribGoal(null)}>
          <form className="form" onSubmit={saveContribution} noValidate>
            <p className="muted" style={{ margin: 0 }}>{t('goals.remainingToward')} <strong>{money(contribGoal.target_amount - contribGoal.saved_amount)}</strong></p>
            <label>
              {t('goals.contribAmount')}
              <input type="number" min="1" step="1" value={contribAmount} placeholder={t('goals.contribPlaceholder')} onChange={(e) => { setContribAmount(e.target.value); setContribError(''); }} required />
            </label>
            {contribError && <p className="negative" role="alert" style={{ margin: 0 }}>{contribError}</p>}
            <div className="form-actions">
              <button className="btn secondary" type="button" onClick={() => setContribGoal(null)}>{t('common.cancel')}</button>
              <button className="btn primary" type="submit">{t('goals.addSavings')}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal title={t('goals.deleteGoal')} onClose={() => setDeleteTarget(null)}>
          <p>{t('goals.deletePre')} <strong>{deleteTarget.title}</strong>{t('goals.deletePost', { amount: money(deleteTarget.saved_amount) })}</p>
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button className="btn primary" type="button" onClick={confirmDelete}>{t('goals.deleteGoalBtn')}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
