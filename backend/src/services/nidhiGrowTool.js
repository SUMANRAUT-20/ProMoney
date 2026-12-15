import { conversationHistory } from './laboConversation.js';

export const GROW_PLAN_TOOL = 'growPlan';

export const GROW_EDUCATION = {
  framing: 'General information to learn from — not a recommendation of any specific product.',
  paths: [
    ['Tsumitate NISA', 'A government account for regular small investments where the gains are not taxed. A common first step in Japan.'],
    ['iDeCo', 'A private pension you pay into every month for retirement; the money comes back from age 60 and has tax benefits.'],
    ['Index funds', 'Funds that follow a whole market at once instead of picking single companies — the usual beginner starting point.'],
    ['Ordinary savings', 'Money you might need soon stays in a normal bank account. Growing starts only after the safety buffer is in place.'],
  ],
  offer: "Want to read more about any of these? Tell me which one and I'll bring you resources.",
};

export function asksAboutInvesting(question) {
  return /\b(?:invest(?:ing|ments?)?|lagaani|lagani|invertir|investir|investieren|inwestować)\b|投資|投资|लगानी|निवेश|투자|ลงทุน|đầu tư/iu.test(question.normalize('NFKC'));
}

export function requestsGrowPlan(question) {
  const text = question.normalize('NFKC');
  return asksAboutInvesting(text)
    || /\b(?:grow|build|increase)\b.*\b(?:money|savings|wealth)\b|\b(?:what|how)\b.*\b(?:extra|spare|leftover) (?:money|cash)\b/i.test(text)
    || /お金を(?:増|殖)や|余ったお金|余裕資金|钱.*(?:增值|增长)|(?:पैसा|बचत).*(?:बढ|बढ़)|\bpaisa\b.*\b(?:badhaune|badhaun|badhau)\b/iu.test(text);
}

export function growPlanReply(plan, investing) {
  const yen = (amount) => '¥' + amount.toLocaleString('ja-JP');
  const descriptions = {
    DEBT: ({ amount, targetName }) => `Pay ${yen(amount)} toward ${targetName}.`,
    BUFFER: ({ amount }) => `Set aside ${yen(amount)} for your safety buffer.`,
    GOAL: ({ amount, targetName }) => `Put ${yen(amount)} toward ${targetName}.`,
    INVEST: ({ amount }) => `${yen(amount)} remains to consider for investing.`,
  };
  const sections = [plan.length ? plan.map((step, i) => `${i + 1}. ${descriptions[step.kind](step)}`).join('\n')
    : 'There’s no room to grow yet. Your spendable balance leaves nothing over after upcoming bills. Check your balances on My Accounts and your bills on Bills & Subscriptions.'];
  if (investing || plan.some(({ kind }) => kind === 'INVEST')) {
    sections.push(GROW_EDUCATION.framing, GROW_EDUCATION.paths.map(([name, text]) => `- **${name}** — ${text}`).join('\n'));
  }
  sections.push(GROW_EDUCATION.offer);
  return { answer: sections.join('\n\n') };
}

export function growResourceQuery(question, history) {
  const latest = conversationHistory(history).findLast(({ role }) => role === 'assistant');
  const afterOffer = latest?.content.endsWith(GROW_EDUCATION.offer);
  const resourceRequest = /\b(?:resources?|learn more|read more|beginner(?:'s)? guide)\b|資料|詳しく|स्रोत/iu.test(question);
  if (!afterOffer && !resourceRequest) return null;
  const text = question.normalize('NFKC').toLowerCase().replace(/(?:つみたて|積立)\s*nisa/g, 'tsumitate nisa');
  const names = GROW_EDUCATION.paths.map(([name]) => name).filter((name) => text.includes(name.toLowerCase()));
  const topic = names.join(' and ') || (resourceRequest && (afterOffer || asksAboutInvesting(question)) ? 'investing' : '');
  return topic ? `What is a beginner's guide to ${topic} in Japan?` : null;
}
