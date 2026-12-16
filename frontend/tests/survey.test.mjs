import assert from 'node:assert/strict';
import test from 'node:test';
import { countSurveySecond, markSurveyDone } from '../src/features/survey/survey.js';

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('survey banner is due after 90 seconds per user and never again once answered', () => {
  globalThis.localStorage = memoryStorage();
  globalThis.sessionStorage = memoryStorage();
  for (let second = 1; second < 90; second += 1) assert.equal(countSurveySecond(1), false);
  assert.equal(countSurveySecond(2), false);
  assert.equal(countSurveySecond(1), true);
  markSurveyDone();
  assert.equal(localStorage.getItem('promoney_survey_done'), '1');
  assert.equal(countSurveySecond(1), false);
});
