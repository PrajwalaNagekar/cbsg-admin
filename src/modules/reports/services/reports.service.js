import { api } from '../../../services/api';

const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const formatColHeader = (col) =>
  String(col)
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (ch) => ch.toUpperCase());

const triggerDownload = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const reportToCsvLines = (report, includeHeading = false) => {
  const rows = Array.isArray(report?.tableData) ? report.tableData : [];
  if (!rows.length) {
    return includeHeading ? [escapeCsv(report.title), '"No records available"'] : [];
  }
  const cols = Object.keys(rows[0]);
  const lines = [];
  if (includeHeading) {
    lines.push(`${escapeCsv(report.title)},${escapeCsv(report.subtitle || '')}`);
  }
  lines.push(cols.map((c) => escapeCsv(formatColHeader(c))).join(','));
  for (const row of rows) {
    lines.push(cols.map((c) => escapeCsv(row[c])).join(','));
  }
  return lines;
};

const reportToHtmlSection = (report) => {
  const rows = Array.isArray(report?.tableData) ? report.tableData : [];
  const cols = rows.length ? Object.keys(rows[0]) : [];

  const tableHtml = rows.length
    ? `<table>
        <thead><tr>${cols.map((c) => `<th>${escapeHtml(formatColHeader(c))}</th>`).join('')}</tr></thead>
        <tbody>${rows
          .map(
            (r) =>
              `<tr>${cols.map((c) => `<td>${escapeHtml(r[c])}</td>`).join('')}</tr>`
          )
          .join('')}</tbody>
      </table>`
    : '<p style="color:#777;font-size:12px;">No records available.</p>';

  return `
    <section style="margin-bottom:24px;page-break-inside:avoid;">
      <h2 style="margin:0 0 2px 0;font-size:15px;color:#2c1b15;">${escapeHtml(report.title)}</h2>
      <p style="margin:0 0 10px 0;font-size:11px;color:#7a6e67;">${escapeHtml(report.subtitle || '')}</p>
      ${tableHtml}
    </section>
  `;
};

const exportHtmlPrint = (title, sectionsHtml) => {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) {
    throw new Error('Pop-up blocked. Allow pop-ups to print/save PDF.');
  }
  const safeTitle = escapeHtml(title);
  win.document.write(`<!doctype html>
    <html>
      <head>
        <title>${safeTitle}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #2c1b15; }
          h1 { font-size: 18px; margin-bottom: 4px; }
          .meta { font-size: 11px; color: #61554d; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 12px; }
          th, td { border: 1px solid #dfd6c6; padding: 6px 8px; text-align: left; }
          th { background: #faf7f2; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>CBSG Finance Limited — ${safeTitle}</h1>
        <div class="meta">Generated on ${new Date().toLocaleString('en-IN')}</div>
        ${sectionsHtml}
      </body>
    </html>`);
  win.document.close();
  win.focus();
  win.print();
};

export const reportsService = {
  async getReports({ range = 'all', startDate, endDate, branchId = 'all' } = {}) {
    const params = {};
    if (range && range !== 'all') params.range = range;
    if (range === 'custom' && startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }
    if (branchId && branchId !== 'all') params.branchId = branchId;

    const { data } = await api.get('/admin/reports', { params });
    const payload = data?.data || {};
    return {
      periodLabel: payload.periodLabel || 'Live Audit',
      generatedAt: payload.generatedAt || null,
      branches: Array.isArray(payload.branches) ? payload.branches : [],
      reports: Array.isArray(payload.reports) ? payload.reports : [],
    };
  },

  exportSingleReport(report, format = 'CSV') {
    const slug = report.id || 'report';
    if (format === 'CSV') {
      const lines = reportToCsvLines(report, false);
      triggerDownload(
        lines.join('\n') || 'No records available',
        `cbsg_${slug}_${Date.now()}.csv`,
        'text/csv;charset=utf-8;'
      );
      return;
    }

    if (format === 'Excel') {
      const html = `<html><head><meta charset="utf-8" /></head><body>${reportToHtmlSection(report)}</body></html>`;
      triggerDownload(
        html,
        `cbsg_${slug}_${Date.now()}.xls`,
        'application/vnd.ms-excel;charset=utf-8;'
      );
      return;
    }

    exportHtmlPrint(report.title, reportToHtmlSection(report));
  },

  exportAllReports(reports = [], format = 'CSV') {
    if (format === 'CSV') {
      const blocks = reports.map((rep) => reportToCsvLines(rep, true).join('\n'));
      triggerDownload(
        blocks.join('\n\n'),
        `cbsg_reports_pack_${Date.now()}.csv`,
        'text/csv;charset=utf-8;'
      );
      return;
    }

    if (format === 'Excel') {
      const sections = reports.map(reportToHtmlSection).join('<br/>');
      const html = `<html><head><meta charset="utf-8" /></head><body>${sections}</body></html>`;
      triggerDownload(
        html,
        `cbsg_reports_pack_${Date.now()}.xls`,
        'application/vnd.ms-excel;charset=utf-8;'
      );
      return;
    }

    exportHtmlPrint('Audit & Analytics Pack', reports.map(reportToHtmlSection).join(''));
  },
};

export default reportsService;
