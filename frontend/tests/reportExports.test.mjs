import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('Detailed report exports enable for a loaded snapshot, including empty results', async (t) => {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, plugins: [react()],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  });
  t.after(() => vite.close());
  const { AuthProvider } = await vite.ssrLoadModule('/src/context/AuthContext.jsx');
  const { FinanceProvider } = await vite.ssrLoadModule('/src/context/FinanceContext.jsx');
  const { ReportExportActions } = await vite.ssrLoadModule('/src/features/analytics/DetailedReport.jsx');

  for (const [report, exporting, expectedDisabled] of [
    [null, false, 3],
    [{ rows: [], version: 'loaded-empty' }, false, 0],
    [{ rows: [{ id: 1 }], version: 'loaded-with-rows' }, false, 0],
    [{ rows: [], version: 'in-progress' }, true, 3],
  ]) {
    const markup = renderToStaticMarkup(createElement(AuthProvider, null,
      createElement(FinanceProvider, null, createElement(ReportExportActions, { report, exporting })),
    ));
    assert.equal((markup.match(/<button\b/g) ?? []).length, 3);
    assert.equal((markup.match(/<button\b[^>]*\bdisabled=""/g) ?? []).length, expectedDisabled);
  }
});
