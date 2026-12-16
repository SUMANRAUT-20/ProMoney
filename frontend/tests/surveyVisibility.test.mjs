import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// The real banner waits 90 seconds; a marker shows whether the layout mounts it at all.
const surveyStubs = {
  name: 'survey-stubs',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/survey/SurveyBanner.jsx')) return "export default () => 'SURVEY_BANNER';";
    if (id.includes('/survey/survey.js')) return code.replace(/SURVEY_URL = "[^"]*"/, 'SURVEY_URL = "https://example.com/survey"');
    return null;
  },
};

test('survey link and banner show for a normal user and never for the demo account', async (t) => {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, plugins: [surveyStubs, react()],
    cacheDir: 'node_modules/.vite-survey-test', // The stub plugin changes the config hash; sharing the cache races other tests.
    resolve: { alias: { 'react-router-dom': 'react-router' } }, // Its CommonJS re-export hides the named exports from SSR.
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  });
  t.after(() => vite.close());
  const { MemoryRouter } = await vite.ssrLoadModule('react-router');
  const { AuthProvider } = await vite.ssrLoadModule('/src/context/AuthContext.jsx');
  const { FinanceProvider } = await vite.ssrLoadModule('/src/context/FinanceContext.jsx');
  const { default: WorkspaceLayout } = await vite.ssrLoadModule('/src/components/layout/WorkspaceLayout.jsx');

  for (const [user, visible] of [
    [{ id: 1, display_name: 'Normal', email: 'user@example.com' }, true],
    [{ id: 2, display_name: 'Demo', email: 'demo@promoney.local' }, false],
    [{ id: 3, display_name: 'Demo', email: 'other@example.com', is_demo: true }, false],
  ]) {
    globalThis.localStorage = {
      getItem: (key) => (key === 'pm_auth_user' ? JSON.stringify(user) : null), setItem() {}, removeItem() {},
    };
    const markup = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/settings'] },
      createElement(AuthProvider, null, createElement(FinanceProvider, null, createElement(WorkspaceLayout)))));
    assert.ok(markup.includes(user.email), 'the signed-in sidebar rendered');
    assert.equal(markup.includes('https://example.com/survey'), visible, user.email + ' sidebar link');
    assert.equal(markup.includes('SURVEY_BANNER'), visible, user.email + ' banner');
  }
});
