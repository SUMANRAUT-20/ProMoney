import assert from 'node:assert/strict';
import test from 'node:test';
import { clearLaboHistory, loadLaboHistory, saveLaboHistory } from '../src/context/laboHistory.js';

function useTestStorage(t) {
  const data = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
}

test('A new Nidhi view can restore the same ordered conversation for its signed-in user', (t) => {
  useTestStorage(t);
  const messages = [
    { id: 'first', role: 'user', text: 'What can I do here?' },
    { id: 'second', role: 'ai', text: 'You can review your spending.' },
  ];
  saveLaboHistory(1, messages);
  assert.deepEqual(loadLaboHistory(1), messages);
  assert.deepEqual(loadLaboHistory(2), []);
  assert.deepEqual(loadLaboHistory(1), messages);
});

test('Logout or demo reset clears only that account’s stored messages', (t) => {
  useTestStorage(t);
  const messages = [{ role: 'user', text: 'A private message' }];
  saveLaboHistory(1, messages);
  saveLaboHistory(2, messages);
  clearLaboHistory(1);
  assert.deepEqual(loadLaboHistory(1), []);
  assert.deepEqual(loadLaboHistory(2), messages);
});

test('Restored reviews cannot confirm an allocation, write memory or undo a prior save', (t) => {
  useTestStorage(t);
  const messages = [{
    role: 'ai', text: 'Please review your options.', allocation: { proposals: [{ kind: 'goal' }] },
    proposalReview: true, memoryProposal: { patch: { preference: 'fixture' } }, savedIds: [1],
  }];
  saveLaboHistory(1, messages);
  assert.deepEqual(loadLaboHistory(1), [{
    role: 'ai', text: 'Please review your options.', allocation: { proposals: [{ kind: 'goal' }] },
    allocationClosed: true, expiredReview: true,
  }]);
  assert.equal(messages[0].allocationClosed, undefined);
  assert.deepEqual(messages[0].savedIds, [1]);
});
