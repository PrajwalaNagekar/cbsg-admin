import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Download, RotateCcw } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { LoadingState } from '../../../components/common/Loader';
import ReportCard from '../components/ReportCard';
import ReportPreviewModal from '../components/ReportPreviewModal';
import { reportsService } from '../services/reports.service';
import { notify } from '../../../utils/notify';

const RANGE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'custom', label: 'Custom Range' },
];

const FORMAT_OPTIONS = [
  { value: 'PDF', label: 'PDF Format' },
  { value: 'Excel', label: 'Excel (.xls)' },
  { value: 'CSV', label: 'CSV (.csv)' },
];

export function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [branches, setBranches] = useState([]);
  const [periodLabel, setPeriodLabel] = useState('Live Audit');
  const [range, setRange] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [branchId, setBranchId] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('PDF');
  const [activePreviewReport, setActivePreviewReport] = useState(null);

  const canFetch = range !== 'custom' || (Boolean(customStart) && Boolean(customEnd));

  const loadReports = useCallback(
    async ({ isReload = false } = {}) => {
      if (!canFetch) return;
      if (isReload) setRefreshing(true);
      setError('');
      try {
        const res = await reportsService.getReports({
          range,
          startDate: customStart,
          endDate: customEnd,
          branchId,
        });
        setReports(res.reports);
        setBranches(res.branches);
        setPeriodLabel(res.periodLabel);
      } catch (err) {
        setError(err.message || 'Failed to load reports.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [canFetch, range, customStart, customEnd, branchId]
  );

  useEffect(() => {
    if (!canFetch) return;
    let active = true;
    reportsService
      .getReports({
        range,
        startDate: customStart,
        endDate: customEnd,
        branchId,
      })
      .then((res) => {
        if (!active) return;
        setReports(res.reports);
        setBranches(res.branches);
        setPeriodLabel(res.periodLabel);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canFetch, range, customStart, customEnd, branchId]);

  const handleExportAll = () => {
    if (!reports.length) {
      notify.error('No reports loaded to export.');
      return;
    }
    try {
      reportsService.exportAllReports(reports, selectedFormat);
      if (selectedFormat !== 'PDF') {
        notify.success(`Exported all reports (${selectedFormat}).`);
      }
    } catch (err) {
      notify.error(err.message || 'Failed to export reports.');
    }
  };

  const branchOptions = [
    { value: 'all', label: 'All branches' },
    ...branches.map((b) => ({ value: b.id, label: b.name })),
  ];

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Reports', 'Reports & Analytics']}
        title="Reports & analytics"
        subtitle={periodLabel}
        actions={
          <>
            <CustomSelect
              variant="header"
              value={range}
              onChange={setRange}
              ariaLabel="Filter by period"
              options={RANGE_OPTIONS}
              className="min-w-[138px]"
            />

            {range === 'custom' && (
              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
                <Calendar className="w-3.5 h-3.5 text-[#f3e6d4] shrink-0" />
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  aria-label="Start date"
                  className="bg-transparent text-xs text-white outline-none scheme-dark"
                />
                <span className="text-white/50">–</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  aria-label="End date"
                  className="bg-transparent text-xs text-white outline-none scheme-dark"
                />
              </div>
            )}

            <CustomSelect
              variant="header"
              value={branchId}
              onChange={setBranchId}
              ariaLabel="Filter by branch"
              options={branchOptions}
              className="min-w-[148px]"
            />

            <CustomSelect
              variant="header"
              value={selectedFormat}
              onChange={setSelectedFormat}
              ariaLabel="Select export format"
              options={FORMAT_OPTIONS}
              align="right"
              className="min-w-[126px]"
            />

            <button
              type="button"
              onClick={() => loadReports({ isReload: true })}
              disabled={refreshing || loading}
              aria-label="Reload reports"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-[#f3e6d4] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Reloading…' : 'Reload'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportAll}
              disabled={loading || reports.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export all</span>
            </button>
          </>
        }
        className="mb-5"
      />

      <div className="space-y-5 max-w-7xl mx-auto pb-16">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadReports({ isReload: true })}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs py-16">
            <LoadingState label="Generating live reports..." />
          </div>
        ) : (
          /* 6 Report Cards Grid: 2 rows x 3 columns */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onPreview={(rep) => setActivePreviewReport(rep)}
              />
            ))}
          </div>
        )}

        {/* Report Preview Modal */}
        <ReportPreviewModal
          report={activePreviewReport}
          isOpen={!!activePreviewReport}
          onClose={() => setActivePreviewReport(null)}
        />
      </div>
    </DashboardLayout>
  );
}

export default ReportsPage;
