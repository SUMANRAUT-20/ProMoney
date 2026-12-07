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

test('Camera options and the image button stage photos without sending', async (t) => {
  const render = await loadComposer(t);
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Staging made a network request'));
  const send = t.mock.fn();
  const changeDraft = t.mock.fn();
  const props = { input: 'Keep this draft', setInput: changeDraft, send, stageFiles(files) {
    props.attachment = stageChatAttachment(files) ?? props.attachment;
  } };
  let controls;
  render(props, (items) => { controls = items; });
  const camera = controls.find(({ props }) => props.className === 'labo-camera');
  const [trigger, options] = camera.props.children;
  assert.equal(trigger.props['aria-label'], 'Camera');
  assert.equal(trigger.props['aria-controls'], options.props.id);
  assert.equal(options.props.hidden, true);
  assert.match(renderToStaticMarkup(trigger.props.children), /class="lucide lucide-camera"/);
  assert.deepEqual(options.props.children.map(({ props }) => props.children), ['Take photo', 'Choose image']);
  const imageButton = controls.find(({ props }) => props['aria-label'] === 'Attach bill or receipt photo');
  assert.match(renderToStaticMarkup(imageButton.props.children), /class="lucide lucide-image"/);
  assert.ok(!imageButton.props.className.includes('labo-camera'));

  const inputs = controls.filter(({ props }) => props.type === 'file' && props.accept === 'image/*');
  assert.equal(inputs.length, 2);
  const cameraInput = inputs.find(({ props }) => props.capture === 'environment');
  const galleryInput = inputs.find(({ props }) => props.capture === undefined);
  cameraInput.ref.current = { click: t.mock.fn() };
  galleryInput.ref.current = { click: t.mock.fn() };
  trigger.props.onClick();
  assert.equal(cameraInput.ref.current.click.mock.callCount(), 0);
  assert.equal(galleryInput.ref.current.click.mock.callCount(), 0);

  const [takePhoto, chooseImage] = options.props.children;
  for (const [action, input, otherInput, name] of [
    [takePhoto, cameraInput, galleryInput, 'camera-receipt.jpg'],
    [chooseImage, galleryInput, cameraInput, 'chooser-receipt.jpg'],
    [imageButton, galleryInput, cameraInput, 'gallery-receipt.jpg'],
  ]) {
    input.ref.current.click.mock.resetCalls();
    otherInput.ref.current.click.mock.resetCalls();
    action.props.onClick();
    assert.equal(input.ref.current.click.mock.callCount(), 1);
    assert.equal(otherInput.ref.current.click.mock.callCount(), 0);
    const file = new File(['image bytes'], name, { type: 'image/jpeg' });
    const selection = { files: [file], value: file.name };
    input.props.onChange({ currentTarget: selection });
    assert.deepEqual(props.attachment, { file, format: 'photo' });
    assert.equal(selection.value, '');
    input.props.onChange({ currentTarget: { files: [], value: '' } });
    assert.equal(props.attachment.file, file);
  }
  const staged = render(props, () => {});
  assert.match(staged, /aria-label="Staged attachment"/);
  assert.match(staged, /gallery-receipt\.jpg/);
  assert.match(staged, /value="Keep this draft"/);
  assert.equal(changeDraft.mock.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});

test('The camera is hidden by default and shown at the tablet breakpoint', () => {
  const css = readFileSync(new URL('../src/features/labo/laboChat.css', import.meta.url), 'utf8');
  assert.match(css, /\.labo-camera\s*\{\s*display:\s*none;/);
  assert.match(css, /@media\s*\(max-width:\s*800px\)\s*\{\s*\.labo-composer \.labo-input-row \.labo-camera\s*\{\s*display:\s*block;/);
});
