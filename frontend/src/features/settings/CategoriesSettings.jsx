import { useState } from 'react';
import { Modal } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { categoryLabel } from '../../i18n/categoryLabel';

export default function CategoriesSettings() {
  const { budgets, categories, saveCategory, removeCategory, t } = useFinance();
  const [draft, setDraft] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function openCategory(category = { name: '', kind: 'expense' }) {
    setError('');
    setDraft(category);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await saveCategory({ ...draft, name: draft.name.trim() }, draft.id);
      setDraft(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await removeCategory(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section-card card settings-card" aria-labelledby="categories-heading">
      <div className="section-title">
        <h2 id="categories-heading">{t('set.tabCategories')}</h2>
        <button className="btn secondary" type="button" onClick={() => openCategory()}>{t('set.addCategory')}</button>
      </div>
      {[true, false].map((isDefault) => (
        <div key={String(isDefault)}>
          <h3>{t(isDefault ? 'set.defaultCategories' : 'set.myCategories')}</h3>
          {categories.filter((category) => category.is_default === isDefault).map((category) => (
            <div className="setting-row" key={category.id}>
              <div>
                <strong>{categoryLabel(category.name, categories, t)}</strong>
                <div className="muted small">{t(category.kind === 'expense' ? 'tx.expense' : 'tx.income')}</div>
              </div>
              {!isDefault && (
                <div className="form-actions">
                  <button className="btn secondary compact" type="button" aria-label={t('set.renameNamed', { name: category.name })} onClick={() => openCategory(category)}>{t('set.rename')}</button>
                  <button className="btn secondary compact" type="button" aria-label={t('common.deleteNamed', { name: category.name })} onClick={() => { setError(''); setDeleteTarget(category); }}>{t('common.delete')}</button>
                </div>
              )}
            </div>
          ))}
          {!isDefault && !categories.some((category) => !category.is_default) && <p className="muted">{t('set.emptyCategories')}</p>}
        </div>
      ))}
      {draft && (
        <Modal title={t(draft.id ? 'set.renameCategory' : 'set.addCategory')} onClose={() => !busy && setDraft(null)}>
          <form className="form" onSubmit={submit}>
            <label>
              {t('common.name')}
              <input type="text" value={draft.name} maxLength={60} required autoFocus onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </label>
            {!draft.id && (
              <label>
                {t('common.type')}
                <select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value })}>
                  <option value="expense">{t('tx.expense')}</option>
                  <option value="income">{t('tx.income')}</option>
                </select>
              </label>
            )}
            {error && <p className="negative" role="alert">{error}</p>}
            <div className="form-actions">
              <button className="btn secondary" type="button" disabled={busy} onClick={() => setDraft(null)}>{t('common.cancel')}</button>
              <button className="btn primary" type="submit" disabled={busy || !draft.name.trim()}>{t('set.saveCategory')}</button>
            </div>
          </form>
        </Modal>
      )}
      {deleteTarget && (
        <Modal title={t('set.deleteCategory')} onClose={() => !busy && setDeleteTarget(null)}>
          <p>
            {t('set.deleteCategoryBody', { name: deleteTarget.name })}
            {budgets.some((budget) => budget.category_id === deleteTarget.id) && ' ' + t('set.deleteCategoryBudgets')}
          </p>
          {error && <p className="negative" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="btn secondary" type="button" disabled={busy} onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button className="btn primary" type="button" disabled={busy} onClick={confirmDelete}>{t('set.deleteCategory')}</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
