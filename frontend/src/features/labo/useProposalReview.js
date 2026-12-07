import { useCallback, useState } from 'react';
import { makeId, money } from '../../utils/formatters';
import { proposalError, saveConfirmedProposals, undoConfirmedProposals } from './confirmedProposals';
import { redistributeReceiptTax } from './laboService';

function confirmationLabel(items, receipt) {
  if (receipt) return `Added ${items.length} receipt ${items.length === 1 ? 'item' : 'items'}.`;
  const [first] = items;
  if (items.length === 1) {
    return `Added ${money(Math.round(Number(first.amount)))} ${first.category_name} (${String(first.note).trim()})`;
  }
  const total = items.reduce((sum, item) => sum + Math.round(Number(item.amount || 0)), 0);
  return `Added ${items.length} transactions (${money(total)} total)`;
}

export function useProposalReview({ finance, messages, setMessages, busy, setBusy, setError, speak }) {
  const [{ items: pendingProposals, receipt }, setReview] = useState({ items: [], receipt: null });
  const setProposals = useCallback((items, receipt = null) => setReview({ items, receipt }), []);
  const dismissProposal = () => setProposals([]);

  function updateProposalItem(itemId, patch) {
    const categories = finance.categories || [];
    setReview((review) => {
      const taxDistributed = review.receipt?.taxDistributed;
      const items = review.items.map((item) => {
        if (item.itemId !== itemId) return item;
        const next = { ...item, ...patch };
        if (taxDistributed && patch.amount !== undefined) next.taxEdited = true;
        if (patch.category_id !== undefined) {
          const match = categories.find((category) => String(category.id) === String(patch.category_id));
          if (match || review.receipt) next.category_name = match?.name ?? null;
          if (review.receipt && !match) next.category_id = null;
        } else if (patch.kind !== undefined) {
          const match = categories.find((category) => category.kind === patch.kind);
          if (match) Object.assign(next, { category_id: match.id, category_name: match.name });
        }
        return next;
      });
      const redistribute = taxDistributed && (patch.amount !== undefined || patch.selected !== undefined);
      return { ...review, items: redistribute ? redistributeReceiptTax(items) : items };
    });
  }

  const removeProposalItem = (itemId) => setReview((review) => ({
    ...review, items: review.items.filter((item) => item.itemId !== itemId),
  }));
  const updateReceipt = (patch) => setReview((review) => ({ ...review, receipt: { ...review.receipt, ...patch } }));
  const chooseReceiptTotal = () => setProposals([{
    ...receipt.totalProposal, itemId: makeId('prop'), note: receipt.merchant.trim(), transaction_date: receipt.date,
  }]);

  async function confirmProposal() {
    const items = receipt ? pendingProposals.filter((item) => item.selected) : pendingProposals;
    if (busy || items.length === 0) return [];
    const issue = proposalError(items, receipt);
    if (issue) {
      setError(issue);
      return [];
    }
    setBusy(true);
    setError('');
    try {
      const { saved, error } = await saveConfirmedProposals(items, finance, receipt);
      if (saved.length) {
        const savedIds = saved.map(({ record }) => record.id);
        const text = confirmationLabel(items.slice(0, saved.length), receipt);
        setMessages((prev) => [...prev, { id: makeId('msg'), role: 'ai', text, savedIds, undone: false }]);
        speak(text);
      }
      if (error) {
        setError(error);
        const confirmed = new Set(saved.map(({ itemId }) => itemId));
        setProposals(pendingProposals.filter((item) => !confirmed.has(item.itemId)), receipt);
      } else {
        setProposals([]);
      }
      return saved.map(({ record }) => record);
    } finally {
      setBusy(false);
    }
  }

  const undoSave = useCallback(async (targetMessageId = null) => {
    if (busy) return false;
    const target = messages.findLast((message) => message.savedIds?.length && !message.undone &&
      (!targetMessageId || message.id === targetMessageId));
    if (!target) {
      const text = 'There is no recent save from Nidhi to undo.';
      setMessages((prev) => [...prev, { id: makeId('msg'), role: 'ai', text }]);
      speak(text);
      return false;
    }
    setBusy(true);
    setError('');
    try {
      const { remaining, error } = await undoConfirmedProposals(target.savedIds, finance.removeTransaction);
      setMessages((prev) => prev.map((message) => message.id !== target.id ? message : {
        ...message, savedIds: error ? remaining : message.savedIds, undone: !error,
      }));
      if (error) setError(error);
      else speak(`Undone — removed ${target.savedIds.length} ${target.savedIds.length === 1 ? 'record' : 'records'}.`);
      return !error;
    } finally {
      setBusy(false);
    }
  }, [busy, finance, messages, setBusy, setError, setMessages, speak]);

  return {
    pendingProposals, receipt, setProposals, dismissProposal, updateProposalItem, removeProposalItem,
    updateReceipt, chooseReceiptTotal, confirmProposal, undoSave,
  };
}
