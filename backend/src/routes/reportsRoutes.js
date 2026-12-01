import { createHash } from 'node:crypto';
import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { loadDetailReport, readDetailFilters } from '../services/detailReport.js';
import { reportPdf } from '../services/reportExport.js';

const router = Router();

router.get('/detail', requireAuth, async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store').vary('Accept');
    const filters = readDetailFilters(req.query);
    if (!filters) return res.status(400).json({ error: 'Invalid detailed report filters.' });
    const report = await loadDetailReport(req.user.id, filters);
    if (!report) return res.status(404).json({ error: 'Report account or category not found.' });
    const version = '"' + createHash('sha256').update(JSON.stringify(report)).digest('hex') + '"';
    res.set('ETag', version);

    if (req.get('Accept') === 'application/pdf') {
      if (req.get('If-Match') !== version) {
        return res.status(412).json({ error: 'Transactions changed. Review the refreshed report before exporting.' });
      }
      const pdf = await reportPdf({
        title: 'Detailed report',
        filterLine: report.filterLine,
        hasData: report.rows.length > 0,
        sections: [
          {
            title: 'Transactions', columns: report.columns,
            rows: report.rows.map(({ date, item, note, amount, showPlus }) =>
              [date, item, note, (showPlus ? '+' : '') + amount.toLocaleString('ja-JP')]),
          },
          { title: 'Totals', columns: ['Total', 'Amount (JPY)'], rows: report.summary },
        ],
      });
      return res.type('pdf').send(pdf);
    }
    return res.json({ status: 'ok', data: { ...report, version } });
  } catch (error) {
    return next(error);
  }
});

export default router;
