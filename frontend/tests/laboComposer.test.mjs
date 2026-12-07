import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { stageChatAttachment } from '../src/features/labo/composerDraft.js';

async function loadComposer(t) {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    plugins: [react()],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => vite.close());
  const { default: LaboComposer } = await vite.ssrLoadModule('/src/features/labo/LaboComposer.jsx');
  const { AuthProvider } = await vite.ssrLoadModule('/src/context/AuthContext.jsx');
  const { FinanceProvider } = await vite.ssrLoadModule('/src/context/FinanceContext.jsx');
  return (props, inspectControls) => renderToStaticMarkup(createElement(AuthProvider, null,
    createElement(FinanceProvider, null, createElement(function ComposerUnderTest() {
      const composer = LaboComposer(props);
      inspectControls(composer.props.children[1].props.children);
      return composer;
    })),
  ));
}

test('Take photo opens a rear-camera input and stages the receipt without sending', async (t) => {
  const render = await loadComposer(t);
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Staging made a network request'));
  const send = t.mock.fn();
  const changeDraft = t.mock.fn();
  const openPicker = t.mock.fn();
  const file = new File(['image bytes'], 'camera-receipt.jpg', { type: 'image/jpeg' });
  const props = { input: 'Keep this draft', setInput: changeDraft, send, stageFiles(files) {
    props.attachment = stageChatAttachment(files) ?? props.attachment;
  } };
  let button;
  let camera;
  const html = render(props, (controls) => {
    button = controls.find(({ props }) => props['aria-label'] === 'Take photo');
    camera = controls.find(({ props }) => props.capture === 'environment');
  });
  assert.match(html, /<button[^>]+aria-label="Take photo"[^>]+title="Take photo"[^>]*><svg[^>]+class="lucide lucide-image"/);
  assert.equal(camera.props.type, 'file');
  assert.equal(camera.props.accept, 'image/*');
  camera.ref.current = { click: openPicker };
  assert.equal(openPicker.mock.callCount(), 0);
  button.props.onClick();
  assert.equal(openPicker.mock.callCount(), 1);

  const selection = { files: [file], value: file.name };
  camera.props.onChange({ currentTarget: selection });
  assert.deepEqual(props.attachment, { file, format: 'photo' });
  assert.equal(selection.value, '');
  camera.props.onChange({ currentTarget: { files: [], value: '' } });
  const staged = render(props, () => {});
  assert.match(staged, /aria-label="Staged attachment"/);
  assert.match(staged, /camera-receipt\.jpg/);
  assert.match(staged, /value="Keep this draft"/);
  assert.equal(changeDraft.mock.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});

test('The photo shortcut is hidden by default and shown at the tablet breakpoint', () => {
  const css = readFileSync(new URL('../src/features/labo/laboChat.css', import.meta.url), 'utf8');
  assert.match(css, /\.labo-camera\s*\{\s*display:\s*none;/);
  assert.match(css, /@media\s*\(max-width:\s*800px\)\s*\{\s*\.labo-composer \.labo-input-row \.labo-camera\s*\{\s*display:\s*inline-flex;/);
});
