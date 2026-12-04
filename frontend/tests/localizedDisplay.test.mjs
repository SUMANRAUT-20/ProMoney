import assert from 'node:assert/strict';
import test from 'node:test';
import { warningLabel } from '../src/features/dashboard/warningLabel.js';
import { calendarLabel } from '../src/i18n/calendarLabel.js';
import { translations } from '../src/i18n/translations.js';

test('warning translation preserves the amount supplied by the engine', () => {
  const warning = { kind: 'budget_threshold', title: '食費: over budget by ¥1,500' };
  const translate = (key, args) => Object.entries(args).reduce(
    (text, [name, value]) => text.replaceAll('{' + name + '}', value),
    translations.ja[key],
  );
  assert.equal(warningLabel(warning, translate), '食費：予算を¥1,500超過');
  assert.equal(warningLabel({ kind: 'unknown', title: warning.title }, translate), warning.title);
});

test('Nepali month names stay localized when the browser falls back to English', (context) => {
  const DateTimeFormat = Intl.DateTimeFormat;
  context.mock.method(Intl, 'DateTimeFormat', function (_locale, options) {
    return new DateTimeFormat('en-US', options);
  });
  const label = calendarLabel('ne', { month: 'long', year: 'numeric', timeZone: 'UTC' }, (key) => translations.ne[key]);
  assert.equal(label(new Date('2026-12-01T00:00:00Z')), 'डिसेम्बर 2026');
});
