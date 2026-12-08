import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Download,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { LoadingState } from '../../../components/common/Loader';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import CollectionTrendsChart from '../components/CollectionTrendsChart';
import { dashboardService } from '../services/dashboard.service';
import { ROUTES } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/helpers';
import { notify } from '../../../utils/notify';
import TablePagination from '../../../components/common/TablePagination';
import { DEFAULT_PAGE_SIZE } from '../../../utils/pagination';

const RANGE_OPTIONS = [
  { id: '7d', label: '7D' },
  { id: '14d', label: '14D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: 'custom', label: 'Custom' },
];

const PAYMENT_OPTIONS = [
  { value: 'all', label: 'All modes' },
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK', label: 'Bank' },
  { value: 'CARD', label: 'Card' },
  { value: 'NETBANKING', label: 'NetBanking' },
];

export function CollectionTrendsPage() {
  const navigate = useNavigate();
  const [range, setRange] = useState('14d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [branchId, setBranchId] = useState('all');
  const [paymentType, setPaymentType] = useState('all');
  const [chartMode, setChartMode] = useState('area');
  const [activeTab, setActiveTab] = useState('daily');
  const [tablePage, setTablePage] = useState(1);
  const [tablePageSize, setTablePageSize] = useState(DEFAULT_PAGE_SIZE);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [chartKey, setChartKey] = useState(0);

  const canFetch = range !== 'custom' || (Boolean(customStart) && Boolean(customEnd));

  const fetchTrends = useCallback(
    async ({ isReload = false } = {}) => {
      if (!canFetch) return;
      if (isReload) setReloading(true);
      setError('');
      try {
        const res = await dashboardService.getCollectionTrends({
          range,
          startDate: customStart,
          endDate: customEnd,
          branchId,
          paymentType,
        });
        setData(res);
        setChartKey((k) => k + 1);
      } catch (err) {
        setError(err.message || 'Failed to load collection trends.');
      } finally {
        setLoading(false);
        setReloading(false);
      }
    },
    [canFetch, range, customStart, customEnd, branchId, paymentType]
  );

  useEffect(() => {
    setTablePage(1);
  }, [activeTab, range, customStart, customEnd, branchId, paymentType, tablePageSize]);

  useEffect(() => {
    if (!canFetch) return;
    let active = true;
    dashboardService
      .getCollectionTrends({
        range,
        startDate: customStart,
        endDate: customEnd,
        branchId,
        paymentType,
      })
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
        setChartKey((k) => k + 1);
        if (!customStart && res.startDate) setCustomStart(res.startDate);
        if (!customEnd && res.endDate) setCustomEnd(res.endDate);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load collection trends.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canFetch, range, customStart, customEnd, branchId, paymentType]);

  const handleExport = () => {
    if (!data?.series?.length) {
      notify.error('No collection trend data available to export.');
      return;
    }
    const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Date,ISO Date,Deposits,Amount (INR)'];
    const rows = data.series.map((d) =>
      [d.date, d.isoDate, d.count, d.amount].map(escapeCsv).join(',')
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cbsg_collection_trends_${data.startDate}_${data.endDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const summary = data?.summary || {};
  const series = data?.series || [];
  const reversedSeries = [...series].reverse();
  const recentDeposits = data?.recentDeposits || [];
  const tableRows = activeTab === 'daily' ? reversedSeries : recentDeposits;
  const tableTotalPages = Math.max(1, Math.ceil(tableRows.length / tablePageSize));
  const tableSafePage = Math.min(tablePage, tableTotalPages);
  const tableStart = (tableSafePage - 1) * tablePageSize;
  const pagedDaily = reversedSeries.slice(tableStart, tableStart + tablePageSize);
  const pagedDeposits = recentDeposits.slice(tableStart, tableStart + tablePageSize);
  const branchOptions = [
    { value: 'all', label: 'All branches' },
    ...(data?.branches || []).map((b) => ({ value: b.id, label: b.name })),
  ];

  return (
    <DashboardLayout pageTitle="Collection Trends">
      <PageHeader
        crumbs={['Home', 'Dashboard', 'Collection Trends']}
        title="Collection trends"
        subtitle={
          data?.startDate && data?.endDate
            ? `${data.startDate} to ${data.endDate} · ${data.totalDays} day(s)`
            : 'Daily deposit velocity, branch contribution & mode mix'
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => fetchTrends({ isReload: true })}
              disabled={reloading || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-[#f3e6d4] ${reloading ? 'animate-spin' : ''}`}
              />
              <span>{reloading ? 'Reloading…' : 'Reload'}</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={loading || !series.length}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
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
              onClick={() => fetchTrends({ isReload: true })}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Dynamic Filter Controls */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 bg-[#faf7f2] border border-[#e8e2d5] rounded-xl">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    range === opt.id
                      ? 'bg-[#2c1b15] text-white shadow-xs'
                      : 'text-[#61554d] hover:text-[#2c1b15]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {range === 'custom' && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 bg-[#faf7f2] border border-[#e8e2d5] rounded-xl px-2.5 py-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#8a7e75]" />
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    aria-label="Start date"
                    className="bg-transparent text-xs text-[#2c1b15] outline-none"
                  />
                </div>
                <span className="text-[#8a7e75]">to</span>
                <div className="flex items-center gap-1.5 bg-[#faf7f2] border border-[#e8e2d5] rounded-xl px-2.5 py-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#8a7e75]" />
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    aria-label="End date"
                    className="bg-transparent text-xs text-[#2c1b15] outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <CustomSelect
              variant="surface"
              value={branchId}
              onChange={setBranchId}
              ariaLabel="Filter by branch"
              options={branchOptions}
              className="min-w-[160px] text-xs"
            />

            <CustomSelect
              variant="surface"
              value={paymentType}
              onChange={setPaymentType}
              ariaLabel="Filter by payment mode"
              options={PAYMENT_OPTIONS}
              className="min-w-[132px] text-xs"
            />

            <div className="inline-flex p-1 bg-[#faf7f2] border border-[#e8e2d5] rounded-xl">
              <button
                type="button"
                onClick={() => setChartMode('area')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartMode === 'area'
                    ? 'bg-[#2c1b15] text-white'
                    : 'text-[#61554d] hover:text-[#2c1b15]'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Curve</span>
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartMode === 'bar'
                    ? 'bg-[#2c1b15] text-white'
                    : 'text-[#61554d] hover:text-[#2c1b15]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Bars</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-[#f8d474] via-[#f2be52] to-[#dfa135] rounded-2xl p-5 shadow-2xs border border-[#d29b3f]/40">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#452814]">
              Total Collected
            </span>
            <div className="text-2xl font-extrabold text-[#2c1b15] mt-1">
              {loading ? '—' : summary.totalAmount || '₹0'}
            </div>
            <p className="text-[11px] text-[#452814]/80 mt-1">
              {summary.totalDeposits || 0} deposit{summary.totalDeposits === 1 ? '' : 's'} in range
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Today&apos;s Collection
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">
              {loading ? '—' : summary.todayAmount || '₹0'}
            </div>
            <p className="text-[11px] text-[#7a6e67] mt-1">
              {summary.todayCount || 0} deposit{summary.todayCount === 1 ? '' : 's'} today
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Daily Average
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">
              {loading ? '—' : summary.dailyAverage || '₹0'}
            </div>
            <p className="text-[11px] text-[#7a6e67] mt-1">
              Across {data?.totalDays || 0} day(s)
              {summary.growthPct !== null && summary.growthPct !== undefined && (
                <span
                  className={`ml-1.5 font-semibold ${
                    summary.growthPct >= 0 ? 'text-[#0f7642]' : 'text-rose-700'
                  }`}
                >
                  ({summary.growthPct >= 0 ? '+' : ''}
                  {summary.growthPct}% pace)
                </span>
              )}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Peak Day
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">
              {loading ? '—' : summary.peakDay?.formattedAmount || '₹0'}
            </div>
            <p className="text-[11px] text-[#7a6e67] mt-1">
              {summary.peakDay && summary.peakDay.amount > 0
                ? `${summary.peakDay.date} · ${summary.peakDay.count} deposit(s)`
                : 'No deposits in range'}
            </p>
          </div>
        </div>

        {/* Full-Width Interactive Chart Card */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#2c1b15]">
                Daily Deposit Collections
              </h2>
              <p className="text-[11px] text-[#8a7e75]">
                Hover over any date to inspect exact deposit total and transaction count.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#faf0da] border border-[#e8d9bd] text-[11px] font-semibold text-[#8a6d3b]">
              {range === 'custom' ? 'Custom range' : `Last ${range.toUpperCase()}`}
            </span>
          </div>

          {loading ? (
            <div className="py-20">
              <LoadingState label="Loading collection chart..." />
            </div>
          ) : (
            <CollectionTrendsChart
              key={`${chartKey}-${chartMode}`}
              data={{ dates: series }}
              chartMode={chartMode}
              svgWidth={1040}
              svgHeight={290}
            />
          )}
        </div>

        {/* Branch & Payment Mode Breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* By Payment Mode */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-[#2c1b15] mb-3">
              By Payment Mode
            </h3>
            {loading ? (
              <div className="h-32 rounded-xl bg-[#faf7f2] animate-pulse" />
            ) : (data?.byPaymentType || []).length === 0 ? (
              <p className="text-xs text-[#8a7e75] py-6 text-center">
                No deposits recorded for this filter.
              </p>
            ) : (
              <div className="space-y-3">
                {data.byPaymentType.map((item) => (
                  <div key={item.mode} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2c1b15]">{item.mode}</span>
                      <span className="text-[#61554d]">
                        <strong className="text-[#2c1b15]">
                          {formatCurrency(item.amount)}
                        </strong>{' '}
                        · {item.count} ({item.sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#f5efe4] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#c88a29] transition-all duration-500"
                        style={{ width: `${Math.max(item.sharePct, 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* By Branch */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-[#2c1b15] mb-3">
              By Branch
            </h3>
            {loading ? (
              <div className="h-32 rounded-xl bg-[#faf7f2] animate-pulse" />
            ) : (data?.byBranch || []).length === 0 ? (
              <p className="text-xs text-[#8a7e75] py-6 text-center">
                No branch collections recorded for this filter.
              </p>
            ) : (
              <div className="space-y-3">
                {data.byBranch.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2c1b15] truncate">
                        {item.city ? `${item.name} (${item.city})` : item.name}
                      </span>
                      <span className="text-[#61554d] shrink-0">
                        <strong className="text-[#2c1b15]">
                          {formatCurrency(item.amount)}
                        </strong>{' '}
                        · {item.count} ({item.sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#f5efe4] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2c1b15] transition-all duration-500"
                        style={{ width: `${Math.max(item.sharePct, 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Daily & Deposit Breakdown Table */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-[#f0eae0] flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#2c1b15]">
              Collection Ledger
            </h3>
            <div className="inline-flex p-1 bg-[#faf7f2] border border-[#e8e2d5] rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('daily')}
                className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                  activeTab === 'daily'
                    ? 'bg-[#2c1b15] text-white'
                    : 'text-[#61554d] hover:text-[#2c1b15]'
                }`}
              >
                Daily Summary ({reversedSeries.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('deposits')}
                className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                  activeTab === 'deposits'
                    ? 'bg-[#2c1b15] text-white'
                    : 'text-[#61554d] hover:text-[#2c1b15]'
                }`}
              >
                Deposits ({(data?.recentDeposits || []).length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-14">
              <LoadingState label="Loading breakdown..." />
            </div>
          ) : activeTab === 'daily' ? (
            <SmoothTableContainer>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#f0eae0] text-[10.5px] uppercase tracking-wider text-[#8f8278] font-bold">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Deposits</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody
                  key={pagedDaily.map((day) => day.isoDate).join('|') || 'empty'}
                  className="divide-y divide-[#f7f2ea] table-body-reveal"
                >
                  {reversedSeries.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-[#8f8278]">
                        No days in selected range.
                      </td>
                    </tr>
                  ) : (
                    pagedDaily.map((day) => (
                      <tr key={day.isoDate} className="hover:bg-[#faf7f2]">
                        <td className="py-2.5 px-4 font-medium text-[#2c1b15]">
                          {day.date}{' '}
                          <span className="text-[10px] font-mono text-[#8f8278] ml-1">
                            ({day.isoDate})
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#61554d]">{day.count}</td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#2c1b15]">
                          {formatCurrency(day.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </SmoothTableContainer>
          ) : (
            <SmoothTableContainer>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#f0eae0] text-[10.5px] uppercase tracking-wider text-[#8f8278] font-bold">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Agent</th>
                    <th className="py-3 px-4">Branch</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody
                  key={pagedDeposits.map((tx) => tx.id).join('|') || 'empty'}
                  className="divide-y divide-[#f7f2ea] table-body-reveal"
                >
                  {recentDeposits.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#8f8278]">
                        No deposits in selected range.
                      </td>
                    </tr>
                  ) : (
                    pagedDeposits.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#faf7f2]">
                        <td className="py-2.5 px-4 text-[#61554d] whitespace-nowrap">
                          {tx.time}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                          {tx.customer}
                        </td>
                        <td className="py-2.5 px-4 text-[#61554d] whitespace-nowrap">
                          {tx.agent}
                        </td>
                        <td className="py-2.5 px-4 text-[#61554d] whitespace-nowrap">
                          {tx.branch}
                        </td>
                        <td className="py-2.5 px-4 text-[#61554d] whitespace-nowrap">
                          {tx.mode}
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-[#2c1b15] whitespace-nowrap">
                          {tx.formattedAmount}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </SmoothTableContainer>
          )}

          {!loading && (
            <TablePagination
              className="mt-3"
              page={tablePage}
              totalPages={tableTotalPages}
              total={tableRows.length}
              pageSize={tablePageSize}
              onPageChange={setTablePage}
              onPageSizeChange={(next) => {
                setTablePageSize(next);
                setTablePage(1);
              }}
              label="records"
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CollectionTrendsPage;

