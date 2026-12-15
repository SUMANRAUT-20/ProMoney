import { apiClient } from '../../services/api';
import { makeId, todayISO } from '../../utils/formatters';

/**
 * LA-BO Frontend Service Module (Phase 4 & Phase 6 Branch 1: Voice, Multi-Add, Undo)
 *
 * All LA-BO network, snapshot, Web Speech API (recognition + synthesis),
 * and intent-detection operations live here so React components only
 * render state and invoke hook callbacks.
 */

export const QUICK_QUESTIONS = [
  'labo.askSpent',
  'labo.askBiggest',
  'labo.askSafe',
  'labo.askBudget',
  'labo.askCategories',
  'labo.askCompare',
  'labo.askIncome',
  'labo.askPlan',
  'How can I grow my money?',
];

const VOICE_MUTE_STORAGE_KEY = 'pm_labo_voice_muted_v1';
const VOICE_LANG_STORAGE_KEY = 'pm_labo_voice_lang_v1';

export function loadVoiceMuted() {
  try {
    return localStorage.getItem(VOICE_MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function loadVoiceLang() {
  try {
    const saved = localStorage.getItem(VOICE_LANG_STORAGE_KEY);
    return saved === 'ja-JP' ? 'ja-JP' : 'en-US';
  } catch {
    return 'en-US';
  }
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function detectSpeechLang(text, preferredLang = 'en-US') {
  if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(String(text || ''))) {
    return 'ja-JP';
  }
  return preferredLang || 'en-US';
}

export function stopLaboSpeech() {
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakLaboReply(text, { muted = false, preferredLang = 'en-US', verbatim = false } = {}) {
  if (muted || typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    window.speechSynthesis.cancel();
    const cleanText = verbatim ? text : String(text || '').replace(/[*_`#]/g, '').trim();
    if (!cleanText) return;
    const utterance = new window.SpeechSynthesisUtterance(cleanText);
    utterance.lang = detectSpeechLang(cleanText, preferredLang);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function createSpeechRecognizer({ lang = 'en-US', onTranscript, onEnd, onError }) {
  if (!isSpeechRecognitionSupported()) return null;
  const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognitionCtor();
  recognition.lang = lang;
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let transcript = '';
    let isFinal = false;
    for (let i = 0; i < event.results.length; i += 1) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    if (onTranscript) onTranscript(transcript.trim(), isFinal);
  };

  recognition.onerror = (event) => {
    if (onError) onError(event?.error || 'speech_error');
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  return recognition;
}

/**
 * Detects whether a user message is asking to undo the last LA-BO save (F6).
 */
export function isUndoCommand(text) {
  const clean = String(text || '').trim().toLowerCase();
  return clean === 'undo' || clean === 'undo that' || clean === '取り消し' || clean === '元に戻す';
}

export async function sendLaboQuestion({ question, messages = [] }) {
  const history = messages.slice(-8).map(({ role, text }) => ({
    role: role === 'ai' ? 'assistant' : role, content: text,
  }));
  const payload = await apiClient.laboChat({ question, history });
  if (!payload?.data?.answer) throw new Error('Nidhi did not return a reply.');
  return payload.data;
}

/**
 * Downscales and compresses a receipt/bill photo on the client so the
 * base64 payload sent to `/api/labo/scan` stays compact (~40–120KB).
 */
export async function compressReceiptImage(file, { maxDimension = 1024, quality = 0.78 } = {}) {
  if (!file) throw new Error('Please choose an image file.');
  if (!String(file.type || '').startsWith('image/')) {
    throw new Error('Please select a valid image file (JPEG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width || 800;
    const srcH = img.naturalHeight || img.height || 600;
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH, 1));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function scanLaboReceiptPhoto({
  imageDataUrl,
  categories,
  language = 'en-US',
  userHint = '',
}) {
  const payload = await apiClient.laboScan({
    image: imageDataUrl,
    categories,
    today: todayISO(),
    language,
    userHint,
  });
  const data = payload?.data || {};
  const rawList = Array.isArray(data.proposals)
    ? data.proposals
    : data.proposal
      ? [data.proposal]
      : [];
  const proposals = rawList.map((item) => ({
    ...item,
    itemId: item.itemId || makeId('prop'),
  }));
  const totalProposal = data.receipt?.totalProposal;
  return {
    proposal: proposals[0] || null,
    proposals,
    receipt: totalProposal ? { totalProposal, subtotal: data.receipt.subtotal, taxDistributed: data.receipt.taxDistributed,
      merchant: totalProposal.note, date: totalProposal.transaction_date } : null,
    unreadable: Boolean(data.unreadable || proposals.length === 0),
    requiresMetaProvider: Boolean(data.requiresMetaProvider),
    message:
      data.message ||
      (proposals.length > 0
        ? `I read ${proposals[0].note} for ¥${Number(proposals[0].amount).toLocaleString('ja-JP')}.`
        : "I couldn't read a clear receipt or bill from that photo."),
    provider: data.provider || 'meta',
    model: data.model || null,
  };
}

export function redistributeReceiptTax(items) {
  const groups = new Map();
  for (const item of items) {
    if (!item.selected || item.taxEdited || !item.taxSplit) continue;
    const { group } = item.taxSplit;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(item);
  }
  const updated = new Map();
  for (const rows of groups.values()) {
    // Original fractions keep each selected group's tax proportional to its printed subtotal.
    const divisor = BigInt(rows[0].taxSplit.subtotal);
    const remainders = rows.reduce((sum, { taxSplit }) => sum + BigInt(taxSplit.remainder), 0n);
    const extra = Number((remainders + divisor / 2n) / divisor);
    rows.sort((a, b) => a.taxSplit.rank - b.taxSplit.rank).forEach((item, rank) => {
      const taxShare = item.taxSplit.floor + Number(rank < extra);
      updated.set(item, { ...item, taxShare, amount: item.taxSplit.printedAmount + taxShare });
    });
  }
  return items.map((item) => updated.get(item) ?? item);
}

export function receiptReconciliation(items, printedTotal, printedSubtotal) {
  let selectedTotal = 0;
  let taxTotal = 0;
  let edited = false;
  for (const item of items) {
    if (!item.selected) continue;
    const amount = Number(item.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) return null;
    selectedTotal += amount;
    if (item.taxEdited) edited = true;
    else taxTotal += item.taxShare ?? 0;
  }
  if (!Number.isSafeInteger(selectedTotal)) return null;
  const itemTotal = selectedTotal - taxTotal;
  return { itemTotal, taxTotal, selectedTotal, edited, difference: selectedTotal - printedTotal,
    subtotalMismatch: printedSubtotal != null && itemTotal !== printedSubtotal };
}
