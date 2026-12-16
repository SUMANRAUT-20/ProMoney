import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// The real banner waits 90 seconds; a marker shows whether the layout mounts it at all.
let menuOpen = false; // Server rendering cannot click, so the test sets the profile menu's initial state.
globalThis.surveyTestMenuOpen = () => menuOpen;
const surveyStubs = {
  name: 'survey-stubs',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/survey/SurveyBanner.jsx')) return "export default () => 'SURVEY_BANNER';";
    if (id.includes('/survey/survey.js')) return code.replace(/SURVEY_URL = "[^"]*"/, 'SURVEY_URL = "https://example.com/survey"');
    if (id.includes('/layout/Sidebar.jsx')) {
      const initial = '[profileMenuOpen, setProfileMenuOpen] = useState(false)';
      assert.ok(code.includes(initial));
      return code.replace(initial, initial.replace('false', 'surveyTestMenuOpen()'));
    }
    return null;
  },
};

test('survey link is only in the profile menu, and the banner mounts, for normal and demo users', async (t) => {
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

  for (const user of [
    { id: 1, display_name: 'Normal', email: 'user@example.com' },
    { id: 2, display_name: 'Demo', email: 'demo@promoney.local', is_demo: true },
  ]) {
    globalThis.localStorage = {
      getItem: (key) => (key === 'pm_auth_user' ? JSON.stringify(user) : null), setItem() {}, removeItem() {},
    };
    const render = (open) => {
      menuOpen = open;
      return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/settings'] },
      createElement(AuthProvider, null, createElement(FinanceProvider, null, createElement(WorkspaceLayout)))));
    };
    const closed = render(false);
    assert.ok(closed.includes(user.email), 'the signed-in sidebar rendered');
    assert.ok(!closed.includes('https://example.com/survey'), user.email + ' always-visible sidebar');
    assert.ok(closed.includes('SURVEY_BANNER'), user.email + ' banner');
    const menu = render(true).split('role="menu"')[1];
    const link = menu.indexOf('https://example.com/survey');
    assert.ok(link > 0 && link < menu.indexOf('<button'), user.email + ' survey sits above logout');
  }
});
