import { useLayoutEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useFinance } from "../../context/FinanceContext";
import { translations } from "../../i18n/translations";
import { StatementReview } from "./StatementImport";
import LaboComposer from "./LaboComposer";
import { sendChatDraft, stageChatAttachment } from "./composerDraft";
import { ReportCard } from "./ReportCard";
import { AllocationCard, PurchaseCard } from "./SimulatorCards";
import ChatActionCard from "./ChatActionCard";
import ChatMarkdown from "./ChatMarkdown";
import MemoryReview from "./MemoryReview";
import NidhiAvatar from "./NidhiAvatar";
import TransactionProposals from "./TransactionProposals";
import { useChatScroll } from "./useChatScroll";
import { useLaboAgent } from "./useLaboAgent";
import { observeLaboViewport } from "./laboViewport";
import "./laboChat.css";

/**
 * ProMoney Lab View (Phase 4 & Phase 6 Branch 1: Voice, Multi-Add, Undo)
 * Joint Owners: Arpan Khatiwada & Suman Raut (Members 4 & 5)
 *
 * Renders state from `useLaboAgent()` only — no fetch or calculation logic
 * lives inside this component.
 */
export default function LaboView() {
  const { t } = useFinance();
  const pageRef = useRef(null);
  useLayoutEffect(() => observeLaboViewport(pageRef.current?.closest('.app-shell'), window.visualViewport), []);
  const {
    messages,
    input,
    setInput,
    busy,
    error,
    pendingProposals,
    receipt,
    quickQuestions,
    voiceLang,
    isListening,
    speechSupported,
    toggleListening,
    ask,
    scanPhoto,
    updateProposalItem,
    removeProposalItem,
    confirmProposal,
    dismissProposal,
    updateReceipt,
    chooseReceiptTotal,
    undoSave,
    categories,
    statement,
    confirmAllocation,
    chatActions,
    decideMemory,
  } = useLaboAgent();

  const [attachment, setAttachment] = useState(null);
  const [attachmentError, setAttachmentError] = useState("");
  const { logRef, onScroll, newAnswer, showLatest } = useChatScroll(
    messages, busy, pendingProposals.length, statement.rows.length,
  );
  const proposalsTotal = receipt ? null : pendingProposals.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  function stageFiles(files) {
    if (!files.length) return;
    try {
      setAttachment(stageChatAttachment(files));
      setAttachmentError("");
    } catch (err) {
      setAttachmentError(err.message);
    }
  }

  function removeAttachment() {
    setAttachment(null);
    setAttachmentError("");
  }

  function send() {
    if (busy || (!input.trim() && !attachment)) return;
    if (attachment && attachment.format !== "photo" && statement.rows.length) {
      setAttachmentError("labo.finishStatement");
      return;
    }
    setAttachmentError("");
    if (attachment) {
      setAttachment(null);
      setInput("");
    }
    sendChatDraft(input, attachment, { ask, scanPhoto, importStatement: statement.attach });
  }

  return (
      <section
        ref={pageRef}
        className="labo-page"
        aria-label={t('labo.chat')}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault();
        }}
        onDrop={(event) => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          stageFiles(event.dataTransfer.files);
        }}
      >
        <header className="labo-hero-pill">
          <NidhiAvatar thinking={busy} size="var(--labo-avatar-size)" />
          <div>
            <h1>Nidhi</h1>
            <p className="muted">{t('labo.subtitle')}</p>
          </div>
        </header>

        <div className="labo-log-frame">
          <div className="labo-chat-log" ref={logRef} onScroll={onScroll} role="log" aria-label={t('labo.messages')} tabIndex={0}>
            {messages.map((m, i) => (
              <div
                key={m.id || i}
                className={`labo-msg ${m.role === "user" ? "labo-msg-user" : "labo-msg-ai"}`}
              >
                {m.role === "user" ? <div>{m.questionKey ? t(m.questionKey) : m.text}</div> : <ChatMarkdown text={m.text} />}
                {m.web && (
                  <ul className="labo-web-sources" aria-label={t('labo.webSources')}>
                    {m.web.sources.map(({ title, url }) => (
                      <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{title}</a></li>
                    ))}
                  </ul>
                )}
                {m.chart && (
                  <figure className="labo-chat-chart">
                    <img src={m.chart.dataUrl} alt={m.chart.alt} width={m.chart.width} height={m.chart.height} />
                    <a href={m.chart.dataUrl} download={m.chart.filename}>{t('common.downloadFormat', { format: 'PNG' })}</a>
                  </figure>
                )}
                {m.memoryProposal && <MemoryReview proposal={m.memoryProposal} onDecision={(remembered) => decideMemory(m.id, remembered)} />}
                {m.remembered && <p className="muted small" role="status">{t('labo.remembered')}</p>}
                {m.report && <ReportCard report={m.report} signature={m.signature} downloadFormat={m.downloadFormat} />}
                {m.purchase && <PurchaseCard plan={m.purchase} />}
                {m.allocation && <AllocationCard plan={m.allocation} closed={m.allocationClosed} busy={busy}
                  onConfirm={(proposal) => confirmAllocation(m.id, proposal)} />}
                {m.expiredReview && <p className="muted small">This proposal has expired. Ask Nidhi for a fresh review.</p>}
                {m.warnings?.length > 0 && (
                  <ul>{m.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
                )}
                {(m.savedIds?.length > 0 || m.undone) && (
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                    {m.undone ? (
                      <span className="neutral-badge" role="status">
                        ✓ {t('labo.undone')}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn secondary compact"
                        onClick={() => undoSave(m.id)}
                        disabled={busy}
                        aria-label={t('labo.undoSaved')}
                      >
                        <RotateCcw size={13} /> {t('labo.undo')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {chatActions.pending && (
              <ChatActionCard key={chatActions.pending.id} proposal={chatActions.pending} busy={busy}
                onConfirm={chatActions.confirm} onCancel={chatActions.cancel} />
            )}

            {pendingProposals.length > 0 && (
              <TransactionProposals
                pendingProposals={pendingProposals}
                proposalsTotal={proposalsTotal}
                receipt={receipt}
                updateReceipt={updateReceipt}
                chooseReceiptTotal={chooseReceiptTotal}
                categories={categories}
                busy={busy}
                dismissProposal={dismissProposal}
                updateProposalItem={updateProposalItem}
                removeProposalItem={removeProposalItem}
                confirmProposal={confirmProposal}
              />
            )}

            {statement.rows.length > 0 && <StatementReview statement={statement} categories={categories} busy={busy} />}
            {busy && <div className="labo-thinking" role="status" aria-label={t('labo.thinking')} />}
          </div>
          {newAnswer && (
            <button type="button" className="btn primary compact labo-new-answer" onClick={showLatest}>
              ↓ {t('labo.newAnswer')}
            </button>
          )}
        </div>

        <div className="labo-composer">
          {quickQuestions.length > 0 && <div className="labo-quick">
            {quickQuestions.map((q) => (
              <button key={q} type="button" className="labo-chip" onClick={() => ask(translations.en[q] ?? q, q)} disabled={busy}>
                {t(q)}
              </button>
            ))}
          </div>}
          {(attachmentError || error) && (
            <p className="labo-composer-error form-error" role="alert">{t(attachmentError || error)}</p>
          )}
          <LaboComposer
            input={input} setInput={setInput} attachment={attachment} stageFiles={stageFiles}
            removeAttachment={removeAttachment} send={send} busy={busy} statementPending={statement.rows.length > 0}
            voiceLang={voiceLang} isListening={isListening} speechSupported={speechSupported} toggleListening={toggleListening}
          />
        </div>
      </section>
  );
}
