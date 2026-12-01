import { useState } from "react";
import { CreditCard, Pencil, Plus, Scale, Trash2, Wallet } from "lucide-react";
import { EmptyState, Metric, Modal, PageHeading } from "../../components/ui";
import { useFinance } from "../../context/FinanceContext";
import { money, todayISO } from "../../utils/formatters";
import {
  getAccountPosition,
  getAccountTotals,
  getParentAccountId,
  isDebitCardAccount,
  isCardPaymentDestination,
  isLiabilityAccount,
} from "../../utils/financeMath";
import AccountFormModal, { accountGroup, accountGroups } from "./AccountFormModal";

export default function AccountsView() {
  const { accounts, addAccount, editAccount, removeAccount, transactions, t } = useFinance();
  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [initialGroup, setInitialGroup] = useState("bank");
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const today = todayISO();
  const { held, owed, net } = getAccountTotals(accounts, transactions, today);
  const standaloneAccounts = accounts.filter((a) => !isDebitCardAccount(a));
  const selectedAccounts = accounts.filter((a) => accountGroup(a).id === selectedGroup?.id);

  function openAccount(group = "bank", account = null) {
    setInitialGroup(group);
    setEditingAccount(account);
    setFormOpen(true);
  }

  async function saveAccount(values, uiDetails) {
    if (editingAccount) {
      await editAccount(editingAccount.id, values, uiDetails);
    } else {
      await addAccount(values, uiDetails);
    }
    setFormOpen(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteError("");
    try {
      await removeAccount(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || t('acc.errDelete'));
    }
  }

  function renderAccountCard(account) {
    const group = accountGroup(account);
    const isDebit = isDebitCardAccount(account);
    const parentId = getParentAccountId(account);
    const parentAcc = parentId ? accounts.find((a) => String(a.id) === String(parentId)) : null;

    if (isDebit) {
      return (
        <article className="account-card card" key={account.id}>
          <div className="budget-top">
            <div>
              <h3>💳 {t('acc.linkedName', { name: account.name })}</h3>
              <p style={{ margin: 0 }}>
                {t('acc.linkedToPrefix')} <strong>{parentAcc?.name || t('acc.parentAccount')}</strong> {t('acc.linkedToSuffix')}
              </p>
            </div>
            <span className="neutral-badge">{t(group.labelKey)}</span>
          </div>
          {account.ui_details?.note && <p style={{ marginTop: 8 }}>{account.ui_details.note}</p>}
          <div className="inline-editor">
            <button className="btn secondary compact" type="button" onClick={() => openAccount("debit", account)}>
              <Pencil size={14} /> {t('common.edit')}
            </button>
            <button
              className="btn secondary compact"
              type="button"
              onClick={() => {
                setDeleteError("");
                setDeleteTarget(account);
              }}
              aria-label={t('common.deleteNamed', { name: account.name })}
            >
              <Trash2 size={14} /> {t('common.delete')}
            </button>
          </div>
        </article>
      );
    }

    const position = getAccountPosition(account, transactions, today, accounts);
    const cardCredit = position < 0 && isCardPaymentDestination(account);
    const txDelta = position - Number(account.manual_balance || 0);
    const linkedDebitCards = accounts.filter(
      (item) => isDebitCardAccount(item) && String(getParentAccountId(item)) === String(account.id)
    );

    return (
      <article className="account-card card" key={account.id}>
        <div className="budget-top">
          <div>
            <h3>{account.name}</h3>
            <p style={{ margin: 0 }}>{account.ui_details?.provider || t(group.labelKey)}</p>
          </div>
          <span className="neutral-badge">{t(group.labelKey)}</span>
        </div>
        <div style={{ margin: "14px 0 8px" }}>
          <strong>{money(cardCredit ? -position : position)}</strong>
          <p style={{ margin: "4px 0 0" }}>
            {cardCredit ? t('acc.cardCredit') : isLiabilityAccount(account) ? t('acc.amountOwed') : t('acc.liveBalance')} · {t('acc.opening', { amount: money(account.manual_balance) })}
            {txDelta !== 0 ? ` ${t('acc.fromTx', { delta: `${txDelta > 0 ? "+" : ""}${money(txDelta)}` })}` : ""}
          </p>
        </div>
        {linkedDebitCards.length > 0 && (
          <div
            className="linked-debit-tags"
            style={{ display: "flex", flexDirection: "column", gap: 6, margin: "10px 0" }}
          >
            {linkedDebitCards.map((dc) => (
              <div
                key={dc.id}
                className="linked-debit-tag"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "6px 10px",
                  borderRadius: 8,
                  background: "var(--surface-muted, rgba(15, 23, 42, 0.06))",
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                <span>💳 {t('acc.linkedName', { name: dc.name })}</span>
                <span style={{ display: "inline-flex", gap: 4 }}>
                  <button
                    className="icon-button"
                    type="button"
                    title={t('common.editNamed', { name: dc.name })}
                    aria-label={t('common.editNamed', { name: dc.name })}
                    onClick={() => openAccount("debit", dc)}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    className="icon-button"
                    type="button"
                    title={t('common.deleteNamed', { name: dc.name })}
                    aria-label={t('common.deleteNamed', { name: dc.name })}
                    onClick={() => {
                      setDeleteError("");
                      setDeleteTarget(dc);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
        {account.ui_details?.note && <p>{account.ui_details.note}</p>}
        <div className="inline-editor">
          <button className="btn secondary compact" type="button" onClick={() => openAccount(group.id, account)}>
            <Pencil size={14} /> {t('common.edit')}
          </button>
          <button
            className="btn secondary compact"
            type="button"
            onClick={() => {
              setDeleteError("");
              setDeleteTarget(account);
            }}
            aria-label={t('common.deleteNamed', { name: account.name })}
          >
            <Trash2 size={14} /> {t('common.delete')}
          </button>
        </div>
      </article>
    );
  }

  return (
    <>
      <PageHeading
        title={t('acc.title')}
        subtitle={t('acc.subtitle')}
        action={
          <button className="btn primary" type="button" onClick={() => openAccount()}>
            <Plus size={16} /> {t('acc.addAccount')}
          </button>
        }
      />

      <section className="metrics-grid" aria-label={t('acc.summaryLabel')} style={{ marginBottom: 14 }}>
        <Metric accent icon={Wallet} label={t('acc.moneyHeld')} value={money(held)} />
        <Metric icon={CreditCard} label={t('acc.moneyOwed')} value={money(owed)} small={t('acc.creditCardBalances')} />
        <Metric icon={Scale} label={t('acc.netBalance')} value={money(net)} small={t('acc.matchesHome')} />
      </section>

      <section className="account-groups" aria-label={t('acc.groupsLabel')}>
        {accountGroups.map((group) => {
          const count = accounts.filter((a) => accountGroup(a).id === group.id).length;
          return (
            <button
              className="btn secondary"
              key={group.id}
              type="button"
              onClick={() => setSelectedGroup(group)}
            >
              {t(group.labelKey)} · {count}
            </button>
          );
        })}
      </section>

      {standaloneAccounts.length === 0 ? (
        <EmptyState
          icon="🏦"
          title={t('acc.emptyTitle')}
          description={t('acc.emptyDesc')}
          action={
            <button className="btn primary" type="button" onClick={() => openAccount()}>
              <Plus size={15} /> {t('acc.addFirst')}
            </button>
          }
        />
      ) : (
        <section className="account-grid">{standaloneAccounts.map(renderAccountCard)}</section>
      )}

      <p className="support-note">
        {t('acc.supportNote')}
      </p>

      {selectedGroup && !formOpen && (
        <Modal title={t(selectedGroup.labelKey)} onClose={() => setSelectedGroup(null)}>
          <div style={{ maxHeight: "65dvh", overflowY: "auto", paddingRight: 4 }}>
            <div className="section-title">
              <span className="muted small">{t('acc.inGroup', { count: selectedAccounts.length })}</span>
              <button className="btn primary compact" type="button" onClick={() => openAccount(selectedGroup.id)}>
                <Plus size={15} /> {t('acc.addTo', { group: t(selectedGroup.labelKey) })}
              </button>
            </div>
            {selectedAccounts.length === 0 ? (
              <EmptyState
                icon="🏦"
                title={t('acc.noGroupYet', { group: t(selectedGroup.labelKey).toLowerCase() })}
                description={t('acc.groupEmptyDesc')}
                action={
                  <button className="btn primary" type="button" onClick={() => openAccount(selectedGroup.id)}>
                    <Plus size={15} /> {t('acc.addAccount')}
                  </button>
                }
              />
            ) : (
              <div style={{ display: "grid", gap: 12 }}>{selectedAccounts.map(renderAccountCard)}</div>
            )}
          </div>
        </Modal>
      )}

      {formOpen && (
        <AccountFormModal
          account={editingAccount}
          initialGroup={initialGroup}
          onClose={() => setFormOpen(false)}
          onSave={saveAccount}
        />
      )}

      {deleteTarget && (
        <Modal title={t('acc.deleteAccount')} onClose={() => setDeleteTarget(null)}>
          <p>{t('acc.deleteBody', { name: deleteTarget.name })}</p>
          {deleteError && <p className="negative" role="alert">{deleteError}</p>}
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button className="btn primary" type="button" onClick={confirmDelete}>{t('acc.deleteAccount')}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
