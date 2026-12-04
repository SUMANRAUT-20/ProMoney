import { addMonthsISO, iso, periodComparison, periodSummary } from './financeMath.js';

export const PERIOD_SUMMARY_TOOL = 'period_summary';

const monthNames = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const periodReference = new RegExp('\\b(?:(?:' + monthNames
  + ')(?:\\s+\\d{4})?|(?:last|this) month|\\d{4}(?:-\\d{2}(?:-\\d{2})?)?)\\b', 'gi');

export function requestsPeriodSummary(question) {
  const text = question.normalize('NFKC').trim();
  if (/^(?:(?:please|can you|could you|would you|i (?:want|need) to)\s+)*(?:add|edit|change|delete|remove|set|create|update|save|log|record)\b/i.test(text)) return false;
  const cashFlow = /\b(?:spend(?:ing)?|spent|income|earn(?:ed|ings)?|expenses?|cash flow|transactions?|reports?)\b|支出|収入|kharcha/i;
  const comparison = /\b(?:compare|comparison|versus|vs)\b|比較/i;
  const references = text.match(periodReference) || [];
  const range = references.length > 1 && /\b(?:to|through|until|between|and)\b|[–—]/i.test(text);
  const longer = /\b(?:years?|ytd|annual(?:ly)?|quarters?|q[1-4]\s+\d{4}|(?:last|past|previous)\s+\w+\s+months)\b|今年|去年/i.test(text)
    || references.some((part) => /^(?:19|20)\d{2}$/.test(part));
  return (comparison.test(text) && (references.length > 1 || longer))
    || (cashFlow.test(text) && (longer || range));
}

function monthPeriod(month) {
  const from = iso(month + '-01');
  const end = new Date(from + 'T00:00:00Z');
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  return { from, to: end.toISOString().slice(0, 10) };
}

function periodLabel(value, today) {
  if (typeof value !== 'string') throw new RangeError('Expected a period');
  const year = today.slice(0, 4);
  const month = today.slice(0, 7);
  if (value === 'today') return { from: today, to: today };
  if (value === 'this year') return { from: year + '-01-01', to: today };
  if (value === 'this month') return monthPeriod(month);
  if (value === 'last month') return monthPeriod(addMonthsISO(month + '-01', -1).slice(0, 7));
  if (value === 'last year') value = String(Number(year) - 1);
  if (/^\d{4}$/.test(value)) return { from: iso(value + '-01-01'), to: iso(value + '-12-31') };
  if (/^\d{4}-\d{2}$/.test(value)) return monthPeriod(value);
  if (/^(0[1-9]|1[0-2])$/.test(value)) {
    return monthPeriod((value > month.slice(5) ? Number(year) - 1 : year) + '-' + value);
  }
  const quarter = value.match(/^Q([1-4])(?: (\d{4}))?$/i);
  if (quarter) {
    const end = (quarter[2] || year) + '-' + String(Number(quarter[1]) * 3).padStart(2, '0');
    return { from: addMonthsISO(end + '-01', -2), to: monthPeriod(end).to };
  }
  const relative = value.match(/^last ([1-9]\d*) months$/);
  if (relative) {
    const months = Number(relative[1]);
    if (!Number.isSafeInteger(months) || months >= Number(year) * 12) throw new RangeError('Invalid month span');
    return {
      from: addMonthsISO(month + '-01', -months),
      to: monthPeriod(addMonthsISO(month + '-01', -1).slice(0, 7)).to,
    };
  }
  const day = iso(value);
  return { from: day, to: day };
}

function periodBounds(period, today) {
  if (period?.to === undefined) return periodLabel(period?.from, today);
  const { to } = periodLabel(period.to, today);
  const { from } = periodLabel(period.from, to);
  if (from > to) throw new RangeError('Period start must be on or before its end');
  return { from, to };
}

const label = ({ from, to }) => from === to ? from : from + ' through ' + to;
const jpy = (amount) => (amount < 0 ? '−' : '') + '¥' + Math.abs(amount).toLocaleString('ja-JP');

export function periodSummaryReply(args, { finance, today }) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return null;
  const { periodA, periodB, type, category } = args;
  if (type !== undefined && !['income', 'expense'].includes(type)) return null;
  const categoryMatch = category === undefined ? null : finance.categories.find(({ name }) =>
    typeof category === 'string' && name.normalize('NFKC').toLowerCase() === category.trim().normalize('NFKC').toLowerCase());
  if (category !== undefined && !categoryMatch) {
    return { answer: 'I couldn’t find that category. Check the category name in Settings.' };
  }
  let a, b;
  try {
    a = periodBounds(periodA, today);
    b = periodB === undefined ? null : periodBounds(periodB, today);
  } catch {
    return { answer: 'Which dates should I use for the period summary?' };
  }
  const filters = { categoryId: categoryMatch?.id, type };
  const categoryLabel = categoryMatch ? ' for ' + categoryMatch.name : '';
  if (b) {
    if (type === 'income') return { answer: 'I can summarize income for either period. Which period should I use?' };
    const { expenseA, expenseB, delta } = periodComparison(finance.transactions, a, b, filters);
    return { answer: 'Spending' + categoryLabel + ' was ' + jpy(expenseA) + ' for ' + label(a)
      + ' and ' + jpy(expenseB) + ' for ' + label(b) + '. Change: ' + (delta > 0 ? '+' : '') + jpy(delta) + '.' };
  }
  const { income, expense, net, count, monthlyAvg } = periodSummary(finance.transactions, a.from, a.to, filters);
  const scope = 'For ' + label(a) + categoryLabel + ', ';
  if (!count) return { answer: scope + 'there are no matching records. You can add them on the Transactions page.' };
  const spending = 'spending was ' + jpy(expense) + ', averaging ' + jpy(monthlyAvg) + ' per month.';
  const totals = type === 'expense' ? spending : type === 'income' ? 'income was ' + jpy(income) + '.'
    : spending + ' Income was ' + jpy(income) + ' and net cash flow was ' + jpy(net) + '.';
  return { answer: scope + totals + ' Matching transactions: ' + count + '.' };
}
