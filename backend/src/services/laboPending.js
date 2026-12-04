import { iso } from './financeMath.js';
import { parseLaboAmount, statedLaboAmounts } from './laboAmounts.js';
import { conversationHistory } from './laboConversation.js';
import { actionFromTool, pendingActionFromTool, pendingFieldTypes } from './nidhiTools.js';
import { createHash } from 'node:crypto';

const pendingTurns = new Map();
const MAX_PENDING_TURNS = 512;
const createBudget = /^(?:(?:please|can you|could you|i (?:want|would like) to) )?(?:create|set(?: up)?|start|add|make)(?: me)?(?: a| my)?(?: new)? (?:budget(?: for (.+))?|(.+) budget)$/i;
const newTopic = /^(?:(?:please|can you|could you|i (?:want|would like) to) )?(?:show|report on|what can i|how much (?:did|do|have|can) i|delete|edit|update|create|start|add|make|set|export|download|import|attach)\s|^(?:cancel|new topic|hello|hi)[.!?]*$|(?:別の話|キャンセル|नयाँ विषय|रद्द गर्नुहोस्)/i;
const affirmative = /^(?:yes(?:,? please)?|yeah|yep|correct|exactly|はい|そうです|हो|ho)$/i;
const negative = /^(?:no|nope|not that|いいえ|違います|होइन|hoina)$/i;
const month = /^\d{4}-(?:0[1-9]|1[0-2])$/;

const copy = {
  en: {
    fields: { amount: 'the amount in yen', amount_limit: 'the budget limit in yen', target_amount: 'the target amount in yen', category: 'the category', month: 'the budget month (YYYY-MM)', date: 'the due date (YYYY-MM-DD)' },
    subject: (name) => ` for ${name}`,
    ask: (field, subject) => `What should I use for ${field}${subject}?`,
    clarify: (field, subject) => `I’m asking for ${field}${subject}. Can you tell me what to use?`,
    confirm: (value, field, subject) => `Did you mean ${value} for ${field}${subject}? Please say yes or no.`,
  },
  ja: {
    fields: { amount: '金額（円）', amount_limit: '予算の上限額（円）', target_amount: '目標金額（円）', category: '費目', month: '予算の対象月（YYYY-MM）', date: '支払期限（YYYY-MM-DD）' },
    subject: (name) => `「${name}」の`,
    ask: (field, subject) => `${subject}${field}を教えてもらえますか？`,
    clarify: (field, subject) => `確認したいのは${subject}${field}です。何を使えばよいですか？`,
    confirm: (value, field, subject) => `${subject}${field}は${value}という意味ですか？「はい」か「いいえ」で教えてください。`,
  },
  ne: {
    fields: { amount: 'येनमा रकम', amount_limit: 'येनमा बजेट सीमा', target_amount: 'येनमा लक्ष्य रकम', category: 'वर्ग', month: 'बजेटको महिना (YYYY-MM)', date: 'भुक्तानी मिति (YYYY-MM-DD)' },
    subject: (name) => `${name} को `,
    ask: (field, subject) => `${subject}${field} के राखूँ?`,
    clarify: (field, subject) => `मैले ${subject}${field} सोधेको हुँ। के राखूँ?`,
    confirm: (value, field, subject) => `${subject}${field} ${value} भन्न खोज्नुभएको हो? हो वा होइन भन्नुहोस्।`,
  },
  roman: {
    fields: { amount: 'yen ma rakam', amount_limit: 'yen ma budget limit', target_amount: 'yen ma target rakam', category: 'category', month: 'budget ko mahina (YYYY-MM)', date: 'tirne miti (YYYY-MM-DD)' },
    subject: (name) => `${name} ko `,
    ask: (field, subject) => `${subject}${field} kati wa kun rakhne?`,
    clarify: (field, subject) => `Maile ${subject}${field} sodheko ho. Ke rakhne?`,
    confirm: (value, field, subject) => `${subject}${field} ${value} bhanna khojnu bhayeko ho? Ho wa hoina bhannuhos.`,
  },
};

function languageFor(text) {
  if (/[\u3040-\u30ff\u4e00-\u9faf]/u.test(text)) return 'ja';
  if (/\p{Script=Devanagari}/u.test(text)) return 'ne';
  return /\b(?:kati|kun|bujhina|garna|chahinchha)\b/i.test(text) ? 'roman' : 'en';
}

function threadKey(userId, history) {
  const digest = createHash('sha256').update(JSON.stringify(conversationHistory(history))).digest('base64url');
  return `${userId}:${digest}`;
}

export function readPendingTurn(userId, history, question) {
  const key = threadKey(userId, history);
  if (newTopic.test(question) || question.length > 100) {
    pendingTurns.delete(key);
    return null;
  }
  return pendingTurns.get(key) ?? null;
}

export function recordPendingTurn(userId, history, question, result) {
  pendingTurns.delete(threadKey(userId, history));
  if (!result.pending) return result.response;
  const next = [...conversationHistory(history), { role: 'user', content: question },
    { role: 'assistant', content: result.response.answer }];
  if (pendingTurns.size >= MAX_PENDING_TURNS) pendingTurns.delete(pendingTurns.keys().next().value);
  pendingTurns.set(threadKey(userId, next), result.pending);
  return result.response;
}

function findCategory(text, categories, kind = 'expense') {
  const normalized = text.normalize('NFKC').trim().toLowerCase();
  return categories.find(({ name, kind: categoryKind }) => (!kind || categoryKind === kind)
    && name.normalize('NFKC').trim().toLowerCase() === normalized)?.name;
}

function fieldValue(text, pending, options) {
  const type = pendingFieldTypes[pending.field];
  if (type === 'amount') {
    const amount = parseLaboAmount(text);
    return amount > 0 ? amount : null;
  }
  if (type === 'category') return findCategory(text, options.finance.categories, pending.values.kind) ?? null;
  if (type === 'month') return month.test(text) ? text : null;
  try { return iso(text); } catch { return null; }
}

function guessValue(question, pending, options) {
  const type = pendingFieldTypes[pending.field];
  let candidates;
  if (type === 'amount') candidates = [...statedLaboAmounts(question)].filter((amount) => amount > 0);
  else if (type === 'category') candidates = options.finance.categories.map(({ name }) => name)
    .filter((name) => question.toLowerCase().includes(name.toLowerCase()) && fieldValue(name, pending, options));
  else candidates = [...question.matchAll(/\b\d{4}-\d{2}(?:-\d{2})?\b/g)]
    .map(([value]) => fieldValue(value, pending, options)).filter(Boolean);
  const distinct = [...new Set(candidates)];
  return distinct.length === 1 ? distinct[0] : null;
}

function askField(pending, clarify = false) {
  const { fields, subject, ask, confirm, clarify: explain } = copy[pending.language];
  const label = fields[pending.field] ?? fields[pendingFieldTypes[pending.field]];
  const name = pending.values.category || pending.values.name || pending.values.title || pending.values.note;
  const context = name ? subject(name) : '';
  const value = typeof pending.guess === 'number' ? '¥' + pending.guess.toLocaleString('ja-JP') : pending.guess;
  const answer = value ? confirm(value, label, context) : (clarify ? explain : ask)(label, context);
  return { response: { answer }, pending };
}

export function pendingProposal(name, values, options, language = languageFor(options.userText)) {
  const draft = pendingActionFromTool(name, values, options);
  return draft && askField({ ...draft, language });
}

export function startBudgetTurn(question, options) {
  const request = question.trim().replace(/[.!?]+$/, '').match(createBudget);
  if (!request) return null;
  const name = request[1] ?? request[2];
  const category = name && findCategory(name, options.finance.categories);
  if (name && !category) return null;
  return pendingProposal('propose_budget', { category, budget_month: options.today.slice(0, 7) }, options);
}

export function legacyBudgetPending(history, question, options) {
  const turns = conversationHistory(history);
  if (question.length > 100 || newTopic.test(question) || turns.at(-1)?.role !== 'assistant'
    || !/\b(?:how much\b.*\blimit|what(?: budget)? limit)\b.*?\?/i.test(turns.at(-1).content)) return null;
  const start = turns.findLastIndex(({ role, content }) => role === 'user' && newTopic.test(content));
  if (start < 0) return null;
  const draft = startBudgetTurn(turns[start].content, options)?.pending;
  if (!draft || draft.field !== 'category') return draft ?? null;
  const category = turns.slice(start + 1).filter(({ role }) => role === 'user')
    .map(({ content }) => findCategory(content, options.finance.categories)).findLast(Boolean);
  return category ? { ...draft, field: 'amount_limit', values: { ...draft.values, category } } : draft;
}

export function answerPendingTurn(pending, question, options) {
  const text = question.normalize('NFKC').trim();
  const control = text.replace(/[.!?。！？]+$/, '');
  const value = affirmative.test(control) ? pending.guess : fieldValue(text, pending, options);
  if (value !== null && value !== undefined) {
    const values = { ...pending.values, [pending.field]: value };
    const stated = [...Object.values(pending.values), pending.guess].filter(Number.isSafeInteger);
    const checked = { ...options, userText: [...stated, question].join('\n') };
    const response = actionFromTool(pending.name, values, checked);
    if (response) return { response };
    const next = pendingProposal(pending.name, values, checked, pending.language);
    if (next && next.pending.field !== pending.field) return next;
  }
  const guess = negative.test(control) ? null : guessValue(text, pending, options) ?? pending.guess;
  return askField({ ...pending, guess }, true);
}
