import { BudgetModel } from '../models/budgetModel.js';
import { CategoryModel } from '../models/categoryModel.js';
import { MemoryModel } from '../models/memoryModel.js';
import { TransactionModel } from '../models/transactionModel.js';
import { askLabo } from '../services/laboChat.js';
import { conversationHistory } from '../services/laboConversation.js';
import { tokyoTodayISO } from '../services/financeMath.js';
import { answerPendingTurn, legacyBudgetPending, pendingProposal, recordPendingTurn, startBudgetTurn } from '../services/laboPending.js';
import { buildFinanceSnapshot } from '../services/laboSnapshot.js';
import { aboutThisUser } from '../services/nidhiMemory.js';
import { PERIOD_SUMMARY_TOOL, periodSummaryReply } from '../services/nidhiPeriodTool.js';
import { asksAboutInvesting, growPlanReply } from '../services/nidhiGrowTool.js';
import { actionFromTool, growPlanTool, importGuidance, nidhiTools } from '../services/nidhiTools.js';
import { canSearchWeb, LIVE_WEB_TOOL, liveWebTool, searchLiveWeb } from '../services/tavilySearch.js';
import { prepareChatExport, prepareChatReport } from './laboInsights.js';
import { growPlan, loadLaboPlan } from './laboSimulators.js';

function availableLabels(finance) {
  return {
    accounts: finance.accounts.slice(0, 18).map(({ name }) => name.slice(0, 100)),
    categories: finance.categories.slice(0, 32).map(({ name, kind }) => [name.slice(0, 60), kind]),
  };
}

function readTool(name, args, userId, question) {
  if (name === 'start_import_guidance') return { answer: importGuidance(args?.legacy_xls === true) };
  if (name === LIVE_WEB_TOOL) return searchLiveWeb(question, userId);
  const request = typeof args?.request === 'string' && args.request.trim();
  if (!request || request.length > 400) return null;
  if (name === 'get_report') return prepareChatReport('Report ' + request, userId);
  if (name === 'make_export' && ['pdf', 'xlsx', 'csv'].includes(args.format)) {
    return prepareChatExport(request, args.format, userId);
  }
  return null;
}

export async function chatForPeriod({ userId, question, history }) {
  const [transactions, categories] = await Promise.all([
    TransactionModel.findByUser(userId),
    CategoryModel.findByUser(userId, { seedDefaults: false }),
  ]);
  const today = tokyoTodayISO();
  return askLabo({
    question, history, snapshot: { today },
    appContext: availableLabels({ accounts: [], categories }),
    tools: nidhiTools.filter(({ function: tool }) => tool.name === PERIOD_SUMMARY_TOOL),
    resolveTool: (_name, args) => periodSummaryReply(args, { finance: { transactions, categories }, today }),
    requireTool: true,
  });
}

export async function chatForGrow({ userId, question }) {
  const reply = await askLabo({
    question, snapshot: { today: tokyoTodayISO() }, tools: [growPlanTool], requireTool: true,
    resolveTool: async () => {
      const { steps, language } = await growPlan(userId);
      return growPlanReply(steps, asksAboutInvesting(question), language);
    },
  });
  return { ...reply, growGuide: true };
}

export async function chatForGrowResources(query, userId) {
  const { evidence: _evidence, ...reply } = await searchLiveWeb(query, userId);
  return { ...reply, growGuide: true };
}

export async function chatForUser({ userId, question, history, pending }) {
  const [plan, budgets, categories, memory] = await Promise.all([
    loadLaboPlan(userId), BudgetModel.findByUser(userId),
    CategoryModel.findByUser(userId, { seedDefaults: false }), MemoryModel.findByUser(userId),
  ]);
  const finance = { ...plan, budgets, categories };
  const snapshot = buildFinanceSnapshot(finance);
  const userText = [...conversationHistory(history).filter((turn) => turn.role === 'user').map((turn) => turn.content), question].join('\n');
  const options = { finance, userText, today: snapshot.today };
  const waiting = pending ?? legacyBudgetPending(history, question, options);
  const local = waiting ? answerPendingTurn(waiting, question, options) : startBudgetTurn(question, { ...options, userText: question });
  if (local) return recordPendingTurn(userId, history, question, local);

  let followup;
  const response = await askLabo({
    question, snapshot, history, aboutUser: aboutThisUser(memory), appContext: availableLabels(finance),
    tools: canSearchWeb(question) ? [...nidhiTools, liveWebTool] : nidhiTools,
    resolveTool: (name, args) => {
      if (name === PERIOD_SUMMARY_TOOL) return periodSummaryReply(args, options);
      if (!name.startsWith('propose_')) return readTool(name, args, userId, question);
      const action = actionFromTool(name, args, options);
      if (action) return action;
      followup = pendingProposal(name, args, options);
      return followup?.response ?? null;
    },
  });
  return followup ? { ...response, ...recordPendingTurn(userId, history, question, followup) } : response;
}
