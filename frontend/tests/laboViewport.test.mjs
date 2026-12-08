import assert from 'node:assert/strict';
import test from 'node:test';
import { observeLaboViewport } from '../src/features/labo/laboViewport.js';

test('The chat shell follows visual viewport resize and pan and releases both on unmount', () => {
  const viewport = Object.assign(new EventTarget(), { height: 844, offsetTop: 0, scale: 1 });
  const values = new Map();
  const shell = {
    style: {
      setProperty: (name, value) => values.set(name, value),
      removeProperty: (name) => values.delete(name),
    },
  };

  const stop = observeLaboViewport(shell, viewport);
  assert.equal(values.get('--labo-viewport-height'), '844px');
  viewport.height = 430;
  viewport.dispatchEvent(new Event('resize'));
  assert.equal(values.get('--labo-viewport-height'), '430px');
  viewport.offsetTop = 38;
  viewport.dispatchEvent(new Event('scroll'));
  assert.equal(values.get('--labo-viewport-top'), '38px');

  viewport.scale = 2;
  viewport.height = 215;
  viewport.dispatchEvent(new Event('resize'));
  assert.equal(values.get('--labo-viewport-height'), '430px');

  stop();
  viewport.scale = 1;
  viewport.dispatchEvent(new Event('resize'));
  assert.equal(values.size, 0);
});
