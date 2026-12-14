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

const GROW_EDUCATION_JA = {
  framing: '一般的な情報です。特定の商品をおすすめするものではありません。',
  paths: [
    ['つみたてNISA', '毎月少しずつ投資できる政府の制度で、利益に税金がかかりません。日本では一般的な第一歩です。'],
    ['iDeCo', '老後のための私的年金です。60歳から受け取れます。税制上のメリットもあります。'],
    ['インデックスファンド', '個別の会社を選ぶのではなく、市場全体に投資するファンドです。初心者向けの一般的な選択肢です。'],
    ['普通預金', '近いうちに必要なお金は、通常の銀行口座に置いておきましょう。育てるのは、安全な備えができてからです。'],
  ],
  offer: 'どれか詳しく知りたいですか？教えてくれれば、資料をお持ちします。',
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

export function growPlanReply(plan, investing, language) {
  const yen = (amount) => '¥' + amount.toLocaleString('ja-JP');
  const japanese = language === 'ja';
  const descriptions = japanese ? {
    DEBT: ({ amount, targetName }) => `${targetName}に${yen(amount)}を返済しましょう。`,
    BUFFER: ({ amount }) => `まず安全な備えとして、${yen(amount)}を確保しましょう。`,
    GOAL: ({ amount, targetName }) => `${targetName}に${yen(amount)}を入れましょう。`,
    INVEST: ({ amount }) => `残りの${yen(amount)}は、投資を検討できます。`,
  } : {
    DEBT: ({ amount, targetName }) => `Pay ${yen(amount)} toward ${targetName}.`,
    BUFFER: ({ amount }) => `Set aside ${yen(amount)} for your safety buffer.`,
    GOAL: ({ amount, targetName }) => `Put ${yen(amount)} toward ${targetName}.`,
    INVEST: ({ amount }) => `${yen(amount)} remains to consider for investing.`,
  };
  const empty = japanese
    ? 'まだ育てる余裕がありません。今後の請求を差し引くと、使える残高が残りません。「口座」で残高を、「請求とサブスクリプション」で請求を確認してください。'
    : 'There’s no room to grow yet. Your spendable balance leaves nothing over after upcoming bills. Check your balances on My Accounts and your bills on Bills & Subscriptions.';
  const sections = [plan.length ? plan.map((step, i) => `${i + 1}. ${descriptions[step.kind](step)}`).join('\n') : empty];
  const education = japanese ? GROW_EDUCATION_JA : GROW_EDUCATION;
  if (investing || plan.some(({ kind }) => kind === 'INVEST')) {
    sections.push(education.framing, education.paths.map(([name, text]) => `- **${name}** — ${text}`).join('\n'));
  }
  sections.push(education.offer);
  return { answer: sections.join('\n\n') };
}

export function growResourceQuery(question, history) {
  const latest = conversationHistory(history).findLast(({ role }) => role === 'assistant');
  const afterJapaneseOffer = latest?.content.endsWith(GROW_EDUCATION_JA.offer);
  const afterOffer = afterJapaneseOffer || latest?.content.endsWith(GROW_EDUCATION.offer);
  const resourceRequest = /\b(?:resources?|learn more|read more|beginner(?:'s)? guide)\b|資料|詳しく|स्रोत/iu.test(question);
  if (!afterOffer && !resourceRequest) return null;
  const text = question.normalize('NFKC').toLowerCase().replace(/(?:つみたて|積立)\s*nisa/g, 'tsumitate nisa');
  const names = GROW_EDUCATION.paths.map(([name]) => name).filter((name, index) =>
    text.includes(name.toLowerCase()) || (afterJapaneseOffer && text.includes(GROW_EDUCATION_JA.paths[index][0].toLowerCase())));
  const topic = names.join(' and ') || (resourceRequest && (afterOffer || asksAboutInvesting(question)) ? 'investing' : '');
  return topic ? `What is a beginner's guide to ${topic} in Japan?` : null;
}
