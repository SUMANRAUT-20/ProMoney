import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { laboController } from '../src/controllers/laboController.js';
import { growPlan as growPlanForUser } from '../src/controllers/laboSimulators.js';
import { AccountModel } from '../src/models/accountModel.js';
import { BillModel } from '../src/models/billModel.js';
import { GoalModel } from '../src/models/goalModel.js';
import { SettingsModel } from '../src/models/settingsModel.js';
import { UserModel } from '../src/models/userModel.js';
import { growPlan } from '../src/services/financeMathSimulators.js';
import { GROW_EDUCATION, GROW_PLAN_TOOL, growPlanReply, growResourceQuery, requestsGrowPlan } from '../src/services/nidhiGrowTool.js';
import { expectedA, fixtureA, fixtureB, fixtureC, today } from './fixtures/growPlan.js';

test('Grow A uses spendable after unpaid bills and orders debt, goal, then investing', () => {
  assert.deepEqual(growPlan(fixtureA, today), expectedA);
});

test('Grow B caps the buffer step at the pool and Grow C returns an empty plan', () => {
  assert.deepEqual(growPlan(fixtureB, today), [{ kind: 'BUFFER', amount: 40000 }]);
  assert.deepEqual(growPlan(fixtureC, today), []);
});

test('Grow uses the avalanche order, skips paid bills, and caps the nearest goal at its remaining need', () => {
  const data = { ...fixtureA,
    accounts: [fixtureA.accounts[0], ...[10, 20].map((apr, i) => ({
      ...fixtureA.accounts[1], id: i + 2, name: `Card ${apr}`, ui_details: { apr },
    }))],
    bills: [...fixtureA.bills, { ...fixtureA.bills[0], is_paid: true }],
    goals: [{ ...fixtureA.goals[0], title: 'Later goal', target_date: '2027-04-01' },
      { ...fixtureA.goals[0], target_amount: 45000 }],
    preferences: {},
  };
  assert.deepEqual(growPlan(data, today), [
    { kind: 'DEBT', amount: 50000, targetName: 'Card 20' },
    { kind: 'GOAL', amount: 25000, targetName: 'Moving fund' },
    { kind: 'INVEST', amount: 185000 },
  ]);
});

test('Grow recognizes the requested prompts and only adds education for investing or an INVEST step', () => {
  for (const question of ['How can I grow my money?', 'What should I do with extra money?', 'How do I start investing?',
    'お金を増やすにはどうすればいい？', 'लगानी कसरी सुरु गर्ने?', 'paisa kasari badhaune?']) {
    assert.ok(requestsGrowPlan(question), question);
  }
  assert.equal(requestsGrowPlan('What can I do with my money?'), false);
  const buffer = growPlanReply(growPlan(fixtureB, today), false).answer;
  assert.match(buffer, /^1\. Set aside ¥40,000/);
  assert.ok(!buffer.includes(GROW_EDUCATION.framing));
  const empty = growPlanReply(growPlan(fixtureC, today), false).answer;
  assert.match(empty, /no room to grow yet.*nothing over after upcoming bills/);
  assert.doesNotMatch(empty, /^\d+\. /m);
  assert.ok(!empty.includes(GROW_EDUCATION.framing));
  assert.ok(growPlanReply([], true).answer.includes(GROW_EDUCATION.framing));
});

const japaneseOffer = 'どれか詳しく知りたいですか？教えてくれれば、資料をお持ちします。';
const yen = (amount) => '¥' + amount.toLocaleString('ja-JP');

test('Japanese Grow numbers the buffer-only plan by its engine position', () => {
  const plan = growPlan(fixtureB, today);
  assert.equal(growPlanReply(plan, false, 'ja').answer,
    `1. まず安全な備えとして、${yen(plan[0].amount)}を確保しましょう。\n\n${japaneseOffer}`);
});

test('Japanese Grow uses the approved no-surplus explanation when the engine returns no steps', () => {
  const plan = growPlan(fixtureC, today);
  assert.equal(growPlanReply(plan, false, 'ja').answer, [
    'まだ育てる余裕がありません。今後の請求を差し引くと、使える残高が残りません。「口座」で残高を、「請求とサブスクリプション」で請求を確認してください。',
    japaneseOffer,
  ].join('\n\n'));
});

async function fixtureUser() {
  const user = await UserModel.create({ displayName: 'Grow Fixture', email: `${randomUUID()}@example.test`, passwordHash: null });
  const userId = user.id;
  const { accounts, bills: [bill], goals: [goal], preferences } = fixtureA;
  await Promise.all([
    ...accounts.map(({ name, kind, manual_balance }) => AccountModel.create({ userId, name, kind, manualBalance: manual_balance })),
    BillModel.create({ userId, name: bill.name, amount: bill.amount, dueDate: bill.due_date }),
    GoalModel.create({ userId, title: goal.title, targetAmount: goal.target_amount, savedAmount: goal.saved_amount,
      monthlyPlan: goal.monthly_plan, targetDate: goal.target_date }),
    SettingsModel.updatePreferences(userId, preferences),
  ]);
  return user;
}

async function chat(user, question, history) {
  const res = { statusCode: 200, set() { return this; }, status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; } };
  await laboController.chat({ user, body: { question, history } }, res, (error) => { throw error; });
  assert.equal(res.statusCode, 200, res.body.error);
  return res.body.data;
}

test('The Grow chat uses only engine amounts and the four approved paths, with Tavily for resources', async (t) => {
  const user = await fixtureUser();
  const env = { META_API_URL: 'https://meta.example.test/chat', META_API_KEY: 'fixture-meta', TAVILY_API_KEY: 'fixture-tavily' };
  const saved = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => Object.entries(saved).forEach(([key, value]) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }));
  const calls = [];
  const source = { title: 'Beginner education', url: 'https://example.test/grow', content: 'Begin with general investing education.' };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const payload = JSON.parse(options.body);
    calls.push(url);
    if (url === env.META_API_URL) {
      assert.equal(payload.model, 'muse-ember-1.0');
      assert.doesNotMatch(payload.messages[0].content, /300000|50000|Moving fund/);
      const definitions = payload.messages[0].content.split('Tool definitions: ').at(-1);
      assert.deepEqual(JSON.parse(definitions).map(({ name }) => name), [GROW_PLAN_TOOL]);
      return Response.json({ choices: [{ message: { content: JSON.stringify({
        answer: 'Try UNAPPROVED TICKER with 99% returns and ¥999,999.', tool: { name: GROW_PLAN_TOOL, arguments: {} },
      }) } }] });
    }
    assert.equal(url, 'https://api.tavily.com/search');
    assert.equal(payload.query, "What is a beginner's guide to Index funds in Japan?");
    return Response.json({ answer: source.content, results: [source] });
  });

  const question = 'How can I grow my money?';
  const reply = await chat(user, question);
  const { steps: plan } = await growPlanForUser(user.id);
  assert.deepEqual(plan, expectedA);
  const [debt, goal, invest] = plan;
  assert.equal(reply.answer, [
    `1. Pay ${yen(debt.amount)} toward ${debt.targetName}.\n2. Put ${yen(goal.amount)} toward ${goal.targetName}.\n3. ${yen(invest.amount)} remains to consider for investing.`,
    GROW_EDUCATION.framing,
    GROW_EDUCATION.paths.map(([name, text]) => `- **${name}** — ${text}`).join('\n'),
    GROW_EDUCATION.offer,
  ].join('\n\n'));
  assert.equal(growPlanReply(plan, false, 'ne').answer, reply.answer);
  assert.deepEqual([...reply.answer.matchAll(/¥([\d,]+)/g)].map((match) => Number(match[1].replaceAll(',', ''))), plan.map(({ amount }) => amount));
  assert.deepEqual([...reply.answer.matchAll(/^- \*\*(.+?)\*\* — (.+)$/gm)].map((match) => match.slice(1)), GROW_EDUCATION.paths);
  assert.deepEqual(GROW_EDUCATION.paths.map(([name]) => name), ['Tsumitate NISA', 'iDeCo', 'Index funds', 'Ordinary savings']);
  assert.doesNotMatch(reply.answer, /UNAPPROVED|TICKER|returns|%/);
  assert.equal(reply.action, undefined);
  assert.equal(reply.allocation, undefined);
  assert.equal(reply.growGuide, true);
  assert.ok(reply.answer.endsWith(GROW_EDUCATION.offer));
  const web = await chat(user, 'Index funds', [{ role: 'user', content: question }, { role: 'assistant', content: reply.answer }]);
  assert.match(web.answer, /^\*\*LIVE WEB\*\* · \d{4}-\d{2}-\d{2}/);
  assert.deepEqual(web.web.sources, [{ title: source.title, url: source.url }]);
  assert.equal(web.growGuide, true);
  assert.deepEqual(calls, [env.META_API_URL, 'https://api.tavily.com/search']);

  await SettingsModel.updatePreferences(user.id, { language: 'ja' });
  const japanese = await chat(user, '余ったお金はどうすればいいですか？');
  assert.equal(japanese.answer, [
    `1. ${debt.targetName}に${yen(debt.amount)}を返済しましょう。\n2. ${goal.targetName}に${yen(goal.amount)}を入れましょう。\n3. 残りの${yen(invest.amount)}は、投資を検討できます。`,
    '一般的な情報です。特定の商品をおすすめするものではありません。',
    [
      '- **つみたてNISA** — 毎月少しずつ投資できる政府の制度で、利益に税金がかかりません。日本では一般的な第一歩です。',
      '- **iDeCo** — 老後のための私的年金です。60歳から受け取れます。税制上のメリットもあります。',
      '- **インデックスファンド** — 個別の会社を選ぶのではなく、市場全体に投資するファンドです。初心者向けの一般的な選択肢です。',
      '- **普通預金** — 近いうちに必要なお金は、通常の銀行口座に置いておきましょう。育てるのは、安全な備えができてからです。',
    ].join('\n'),
    japaneseOffer,
  ].join('\n\n'));
  assert.equal(growResourceQuery('インデックスファンド', [{ role: 'assistant', content: japanese.answer }]),
    "What is a beginner's guide to Index funds in Japan?");
});
