const number = String.raw`-?\d+(?:,\d{3})*(?:\.\d+)?`;
const token = new RegExp(String.raw`(?<![\p{Script=Latin}\d.,−])(${number})(k\b|(?!\d|[.,]\d|[kmb万億兆]))`, 'giu');
const yenInput = new RegExp(String.raw`^(?:(?:¥|JPY)\s*)?(${number})(k\b)?(?:\s*(?:yen|JPY|円))?$`, 'iu');

function normalizedAmount(digits, suffix) {
  const value = Number(digits.replaceAll(',', '') + (suffix ? 'e3' : ''));
  return Number.isSafeInteger(value) ? value : null;
}

export function parseLaboAmount(text) {
  const match = String(text ?? '').normalize('NFKC').trim().match(yenInput);
  return match ? normalizedAmount(match[1], match[2]) : null;
}

export function statedLaboAmounts(text) {
  const withoutDates = text.normalize('NFKC').replace(/\b\d{4}[-/]\d{1,2}(?:[-/]\d{1,2})?\b/g, ' ')
    .replace(/JPY(?=\d)/gi, ' ');
  return new Set([...withoutDates.matchAll(token)].map(([, digits, suffix]) => normalizedAmount(digits, suffix))
    .filter((value) => value !== null));
}

export function expandLaboShorthand(text) {
  return text.replace(token, (original, digits, suffix) => {
    const value = suffix ? normalizedAmount(digits, suffix) : null;
    return value === null ? original : String(value);
  });
}
