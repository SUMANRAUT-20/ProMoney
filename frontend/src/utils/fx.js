/**
 * Live FX rates (base JPY) from open.er-api.com — free, no API
 * key. Cached in localStorage for 12h; a stale cache is used
 * when the network fails. Display-only: stored records and
 * exports always stay in JPY (see moneyJpy in formatters.js).
 */
import { CURRENCIES } from './currencies';

const CACHE_KEY = 'pm_fx_rates_v2';
const TTL_MS = 12 * 60 * 60 * 1000;
const API_URL = 'https://open.er-api.com/v6/latest/JPY';

export const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'VND', 'IDR', 'TWD']);

export function readFxCache() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    return parsed?.rates && parsed?.fetchedAt ? parsed : null;
  } catch {
    return null;
  }
}

export async function loadFxRates({ force = false } = {}) {
  const cached = readFxCache();
  if (!force && cached && Date.now() - cached.fetchedAt < TTL_MS) return cached;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`fx http ${res.status}`);
    const json = await res.json();
    if (json?.result !== 'success' || !json.rates) throw new Error('fx bad payload');
    const entry = { base: 'JPY', rates: json.rates, fetchedAt: Date.now() };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
    } catch {
      // storage full / private mode — the in-memory copy still works
    }
    return entry;
  } catch {
    return cached;
  }
}

export function convertFromJpy(amount, to, rates) {
  const num = Number(amount || 0);
  if (!rates || to === 'JPY' || !rates[to]) return num;
  return num * rates[to];
}

export function currencySymbol(code) {
  return CURRENCIES.find((c) => c.code === code)?.symbol || `${code} `;
}

// Format an amount that is ALREADY in `code` (post-conversion).
export function formatInCurrency(value, code) {
  const num = Number(value || 0);
  const decimals = ZERO_DECIMAL_CURRENCIES.has(code) ? 0 : 2;
  const rounded = decimals === 0 ? Math.round(num) : Math.round(num * 100) / 100;
  const abs = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const symbol = currencySymbol(code);
  return rounded < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
}

export function formatConvertedJpy(amountJpy, to, rates) {
  return formatInCurrency(convertFromJpy(amountJpy, to, rates), to);
}
