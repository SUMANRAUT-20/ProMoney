import { Check, Trash2, X } from "lucide-react";
import { money } from "../../utils/formatters";

export default function TransactionProposals({
  pendingProposals, proposalsTotal, categories, busy,
  dismissProposal, updateProposalItem, removeProposalItem, confirmProposal,
}) {
  return (
    <div
      className="card confirm-card"
      role="region"
      aria-label="Confirm proposed transactions"
    >
      <div className="section-title">
        <strong>
          Confirm Before Saving ({pendingProposals.length}{" "}
          {pendingProposals.length === 1 ? "item" : "items"} · {money(proposalsTotal)})
        </strong>
        <button
          type="button"
          className="icon-button"
          onClick={dismissProposal}
          aria-label="Cancel proposal"
        >
          <X size={16} />
        </button>
      </div>

      <div className="labo-proposal-list">
        {pendingProposals.map((item) => {
          const catsOfKind = categories.filter((c) => c.kind === item.kind);
          return (
            <div className="labo-proposal-item" key={item.itemId}>
              <label>
                <span className="muted small">Payee / Title</span>
                <input
                  type="text"
                  value={item.note ?? ""}
                  maxLength={120}
                  aria-label="Proposed payee or title"
                  onChange={(e) => updateProposalItem(item.itemId, { note: e.target.value })}
                />
              </label>

              <label>
                <span className="muted small">Amount (JPY)</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.amount ?? ""}
                  aria-label="Proposed amount JPY"
                  onChange={(e) => updateProposalItem(item.itemId, { amount: e.target.value })}
                />
              </label>

              <label>
                <span className="muted small">Date</span>
                <input
                  type="date"
                  value={item.transaction_date ?? ""}
                  aria-label="Proposed transaction date"
                  onChange={(e) => updateProposalItem(item.itemId, { transaction_date: e.target.value })}
                />
              </label>

              <label>
                <span className="muted small">Category</span>
                <select
                  value={item.category_id ?? ""}
                  aria-label="Proposed category"
                  onChange={(e) => updateProposalItem(item.itemId, { category_id: e.target.value })}
                >
                  {catsOfKind.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              {item.account_name && <span className="small">Account · {item.account_name}</span>}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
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
              </div>
            </div>
          );
        })}
      </div>

      <div className="form-actions">
        <button type="button" className="btn secondary compact" onClick={dismissProposal} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn primary compact" onClick={confirmProposal} disabled={busy}>
          <Check size={14} /> Confirm &amp; Save ({pendingProposals.length})
        </button>
      </div>
    </div>
  );
}
