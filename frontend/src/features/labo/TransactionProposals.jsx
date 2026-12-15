import { Check, Trash2, X } from "lucide-react";
import { money } from "../../utils/formatters";
import { receiptReconciliation } from "./laboService";

function ReceiptDetails({ receipt, updateReceipt, busy }) {
  return (
    <div className="labo-proposal-item labo-receipt-details">
      <label><span className="muted small">Merchant</span>
        <input value={receipt.merchant} maxLength={120} disabled={busy}
          onChange={(e) => updateReceipt({ merchant: e.target.value })} />
      </label>
      <label><span className="muted small">Date</span>
        <input type="date" value={receipt.date} disabled={busy}
          onChange={(e) => updateReceipt({ date: e.target.value })} />
      </label>
    </div>
  );
}

function ReceiptSummary({ receipt, totals }) {
  const printedTotal = money(receipt.totalProposal.amount);
  if (receipt.taxDistributed && totals) {
    const selected = money(totals.selectedTotal);
    if (totals.edited) {
      return <p role="status" className={totals.difference ? "form-error" : "muted small"}>
        Selected total: {selected} · Receipt total: {printedTotal} · Difference: {money(totals.difference)}
      </p>;
    }
    const total = totals.difference ? `Selected total ${selected}` : `Receipt total ${printedTotal}`;
    return <p role="status" className="muted small">Items {money(totals.itemTotal)} + Tax {money(totals.taxTotal)} = {total}</p>;
  }
  const mismatch = totals && (totals.difference !== 0 || totals.subtotalMismatch);
  return <p role="status" className={mismatch ? "form-error" : "muted small"}>
    Items: {totals ? money(totals.itemTotal) : "—"} · Receipt total: {printedTotal} · Difference: {totals ? money(totals.difference) : "—"}
    {totals?.subtotalMismatch && <span> · Printed subtotal: {money(receipt.subtotal)}</span>}
    {!totals && <span> · Enter a positive whole-yen amount for each selected item.</span>}
  </p>;
}

export default function TransactionProposals({
  pendingProposals, proposalsTotal, categories, busy,
  dismissProposal, updateProposalItem, removeProposalItem, confirmProposal,
  receipt, updateReceipt, chooseReceiptTotal,
}) {
  const selectedCount = receipt ? pendingProposals.filter((item) => item.selected).length : pendingProposals.length;
  const totals = receipt && receiptReconciliation(pendingProposals, receipt.totalProposal.amount, receipt.subtotal);
  return (
    <div
      className="card confirm-card"
      role="region"
      aria-label={receipt ? "Review receipt items" : "Confirm proposed transactions"}
    >
      <div className="section-title">
        <strong>
          {receipt ? "Review receipt items" : `Confirm Before Saving (${pendingProposals.length} ${pendingProposals.length === 1 ? "item" : "items"} · ${money(proposalsTotal)})`}
        </strong>
        <button
          type="button"
          className="icon-button"
          onClick={dismissProposal}
          disabled={Boolean(receipt && busy)}
          aria-label="Cancel proposal"
        >
          <X size={16} />
        </button>
      </div>

      {receipt && <ReceiptDetails receipt={receipt} updateReceipt={updateReceipt} busy={busy} />}
      <div className="labo-proposal-list">
        {pendingProposals.map((item) => {
          const catsOfKind = categories.filter((c) => c.kind === item.kind);
          return (
            <div className={receipt ? "labo-proposal-item labo-receipt-item" : "labo-proposal-item"} key={item.itemId}>
              {receipt && <label className="labo-receipt-select"><span className="muted small">Add</span>
                <input type="checkbox" checked={item.selected} disabled={busy} aria-label={`Select ${item.note}`}
                  onChange={(e) => updateProposalItem(item.itemId, { selected: e.target.checked })} />
              </label>}
              <label className={receipt ? "labo-receipt-name" : undefined}>
                <span className="muted small">{receipt ? "Item name" : "Payee / Title"}</span>
                <input
                  type="text"
                  value={item.note ?? ""}
                  maxLength={120}
                  aria-label={receipt ? "Item name" : "Proposed payee or title"}
                  disabled={Boolean(receipt && busy)}
                  onChange={(e) => updateProposalItem(item.itemId, { note: e.target.value })}
                />
                {receipt && item.quantity && <span className="muted small">Qty · {item.quantity}</span>}
              </label>

              <label>
                <span className="muted small">Amount (JPY)</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.amount ?? ""}
                  aria-label="Proposed amount JPY"
                  disabled={Boolean(receipt && busy)}
                  onChange={(e) => updateProposalItem(item.itemId, { amount: e.target.value })}
                />
                {receipt && item.taxSplit && !item.taxEdited && <span className="muted small">
                  {money(item.taxSplit.printedAmount)} + tax {money(item.taxShare)}
                </span>}
                {receipt && item.uncertain && <span className="muted small">Price unreadable on receipt</span>}
              </label>

              {!receipt && <label>
                <span className="muted small">Date</span>
                <input
                  type="date"
                  value={item.transaction_date ?? ""}
                  aria-label="Proposed transaction date"
                  onChange={(e) => updateProposalItem(item.itemId, { transaction_date: e.target.value })}
                />
              </label>}

              <label>
                <span className="muted small">Category</span>
                <select
                  value={item.category_id ?? ""}
                  aria-label="Proposed category"
                  disabled={Boolean(receipt && busy)}
                  onChange={(e) => updateProposalItem(item.itemId, { category_id: e.target.value })}
                >
                  {receipt && <option value="">Uncategorized</option>}
                  {catsOfKind.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              {!receipt && item.account_name && <span className="small">Account · {item.account_name}</span>}
              {!receipt && <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                <strong>{money(Math.round(Number(item.amount || 0)))}</strong>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => removeProposalItem(item.itemId)}
                  aria-label={`Remove ${item.note}`}
                  title="Remove this item"
                >
                  <Trash2 size={14} />
                </button>
              </div>}
            </div>
          );
        })}
      </div>

      {receipt && <ReceiptSummary receipt={receipt} totals={totals} />}
      <div className="form-actions">
        <button type="button" className="btn secondary compact" onClick={dismissProposal} disabled={busy}>
          Cancel
        </button>
        {receipt && <button type="button" className="btn secondary compact" onClick={chooseReceiptTotal} disabled={busy}>
          Total only
        </button>}
        <button type="button" className="btn primary compact" onClick={confirmProposal}
          disabled={busy || Boolean(receipt && (!totals || !selectedCount))}>
          <Check size={14} /> {receipt ? "Add selected" : "Confirm & Save"} ({selectedCount})
        </button>
      </div>
    </div>
  );
}
