import { useState } from "react";
import { RotateCcw } from "lucide-react";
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
import "./laboChat.css";

/**
 * ProMoney Lab View (Phase 4 & Phase 6 Branch 1: Voice, Multi-Add, Undo)
 * Joint Owners: Arpan Khatiwada & Suman Raut (Members 4 & 5)
 *
 * Renders state from `useLaboAgent()` only — no fetch or calculation logic
 * lives inside this component.
 */
export default function LaboView() {
  const {
    messages,
    input,
    setInput,
    busy,
    error,
    pendingProposals,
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
  const proposalsTotal = pendingProposals.reduce((sum, p) => sum + Number(p.amount || 0), 0);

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
      setAttachmentError("Finish or cancel the current statement review before sending another statement.");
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
        className="labo-page"
        aria-label="Nidhi chat"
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
            <p className="muted">Your money assistant</p>
          </div>
        </header>

        <div className="labo-log-frame">
          <div className="labo-chat-log" ref={logRef} onScroll={onScroll} role="log" aria-label="Chat messages" tabIndex={0}>
            {messages.map((m, i) => (
              <div
                key={m.id || i}
                className={`labo-msg ${m.role === "user" ? "labo-msg-user" : "labo-msg-ai"}`}
              >
                {m.role === "user" ? <div>{m.text}</div> : <ChatMarkdown text={m.text} />}
                {m.web && (
                  <ul className="labo-web-sources" aria-label="Live web sources">
                    {m.web.sources.map(({ title, url }) => (
                      <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{title}</a></li>
                    ))}
                  </ul>
                )}
                {m.chart && (
                  <figure className="labo-chat-chart">
                    <img src={m.chart.dataUrl} alt={m.chart.alt} width={m.chart.width} height={m.chart.height} />
                    <a href={m.chart.dataUrl} download={m.chart.filename}>Download PNG</a>
                  </figure>
                )}
                {m.memoryProposal && <MemoryReview proposal={m.memoryProposal} onDecision={(remembered) => decideMemory(m.id, remembered)} />}
                {m.remembered && <p className="muted small" role="status">Remembered</p>}
                {m.report && <ReportCard report={m.report} signature={m.signature} downloadFormat={m.downloadFormat} />}
                {m.purchase && <PurchaseCard plan={m.purchase} />}
                {m.allocation && <AllocationCard plan={m.allocation} closed={m.allocationClosed} busy={busy}
                  onConfirm={(proposal) => confirmAllocation(m.id, proposal)} />}
                {m.warnings?.length > 0 && (
                  <ul>{m.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
                )}
                {m.savedIds?.length > 0 && (
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                    {m.undone ? (
                      <span className="neutral-badge" role="status">
                        ✓ Undone
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn secondary compact"
                        onClick={() => undoSave(m.id)}
                        disabled={busy}
                        aria-label="Undo saved transactions"
                      >
                        <RotateCcw size={13} /> Undo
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
                categories={categories}
                busy={busy}
                dismissProposal={dismissProposal}
                updateProposalItem={updateProposalItem}
                removeProposalItem={removeProposalItem}
                confirmProposal={confirmProposal}
              />
            )}

            {statement.rows.length > 0 && <StatementReview statement={statement} categories={categories} busy={busy} />}
            {busy && <div className="labo-thinking" role="status" aria-label="Thinking" />}
          </div>
          {newAnswer && (
            <button type="button" className="btn primary compact labo-new-answer" onClick={showLatest}>
              ↓ New answer
            </button>
          )}
        </div>

        <div className="labo-composer">
          <div className="labo-quick">
            {quickQuestions.map((q) => (
              <button key={q} type="button" className="labo-chip" onClick={() => ask(q)} disabled={busy}>
                {q}
              </button>
            ))}
          </div>
          {(attachmentError || error) && (
            <p className="labo-composer-error form-error" role="alert">{attachmentError || error}</p>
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
