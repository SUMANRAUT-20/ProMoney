import { BudgetModel } from '../models/budgetModel.js';
import { CategoryModel } from '../models/categoryModel.js';
import { MemoryModel } from '../models/memoryModel.js';
import { askLabo } from '../services/laboChat.js';
import { conversationHistory } from '../services/laboConversation.js';
import { answerPendingTurn, legacyBudgetPending, pendingProposal, recordPendingTurn, startBudgetTurn } from '../services/laboPending.js';
import { buildFinanceSnapshot } from '../services/laboSnapshot.js';
import { aboutThisUser } from '../services/nidhiMemory.js';
import { actionFromTool, importGuidance, nidhiTools } from '../services/nidhiTools.js';
import { canSearchWeb, LIVE_WEB_TOOL, liveWebTool, searchLiveWeb } from '../services/tavilySearch.js';
import { prepareChatExport, prepareChatReport } from './laboInsights.js';
import { loadLaboPlan } from './laboSimulators.js';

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
      if (!name.startsWith('propose_')) return readTool(name, args, userId, question);
      const action = actionFromTool(name, args, options);
      if (action) return action;
      followup = pendingProposal(name, args, options);
      return followup?.response ?? null;
    },
  });
  return followup ? { ...response, ...recordPendingTurn(userId, history, question, followup) } : response;
}
