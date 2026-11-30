import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RotateCcw,
  SlidersHorizontal,
  Download,
  TrendingUp,
  X,
  Sliders,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CollectionTrendsChart from '../components/CollectionTrendsChart';
import {
  dashboardService,
  EMPTY_DASHBOARD_DATA,
} from '../services/dashboard.service';
import { ROUTES } from '../../../utils/constants';

const TX_STATUS_BADGE = {
  Success: 'bg-[#e7f7ed] text-[#0f7642]',
  Pending: 'bg-[#fef1db] text-[#b46500]',
  Processing: 'bg-[#e0f2fe] text-[#0369a1]',
  Failed: 'bg-[#fee2e2] text-[#b91c1c]',
  Reversed: 'bg-[#fee2e2] text-[#b91c1c]',
};

const buildSparklinePath = (points = []) => {
  if (!points.length || points.every((v) => v === 0)) {
    return 'M 2 12 L 46 12';
  }
  const max = Math.max(...points, 1);
  const stepX = points.length > 1 ? 44 / (points.length - 1) : 0;
  return points
    .map((val, idx) => {
      const x = 2 + idx * stepX;
      const y = 14 - (val / max) * 11;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
};

const escapeCsv = (val) => {
  const str = String(val ?? '');
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

export function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(EMPTY_DASHBOARD_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeModal, setActiveModal] = useState(null); // 'kyc', 'approvals', 'details'
  const [alertMessage, setAlertMessage] = useState('');
  const [chartReplayKey, setChartReplayKey] = useState(0);

  const fetchSummary = useCallback(async () => {
    const summary = await dashboardService.getDashboardSummary();
    setData(summary);
    return summary;
  }, []);

  useEffect(() => {
    let active = true;

    dashboardService
      .getDashboardSummary()
      .then((summary) => {
        if (!active) return;
        setData(summary);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load dashboard overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = useCallback(
    async ({ isRefresh = false } = {}) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError('');
        await fetchSummary();
        if (isRefresh) {
          setChartReplayKey((k) => k + 1);
          setAlertMessage('Dashboard data synchronized with CBSG core ledger.');
          setTimeout(() => setAlertMessage(''), 3000);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard overview.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [fetchSummary]
  );

  const handleExport = () => {
    const rows = [
      ['Section', 'Metric / Reference', 'Detail', 'Value / Amount', 'Status'],
      ['Portfolio', 'Deposit Book', data.hero.organization, data.hero.depositBookExact, 'Active'],
      ...data.portfolioPerformance.map((item) => [
        'Portfolio',
        item.indicator,
        '',
        item.value,
        item.status,
      ]),
      [
        'Goal Progress',
        'Collection Efficiency',
        `${data.goalProgress.missedWeeks} missed · ${data.goalProgress.scheduledInstalments} instalments`,
        `${data.goalProgress.percentage}%`,
        'Active',
      ],
      ...data.collectionTrends.dates.map((d) => [
        'Daily Collection',
        d.date,
        `${d.count} deposits`,
        d.amount,
        'Recorded',
      ]),
      ...data.liveTransactions.map((tx) => [
        'Live Transaction',
        tx.transactionId || tx.id,
        `${tx.customer} (${tx.by}) · ${tx.time}`,
        tx.rawAmount,
        tx.status,
      ]),
      ...data.topExecutives.map((exec) => [
        'Top Executive',
        exec.name,
        `${exec.role} · ${exec.customers} customers`,
        exec.rawCollectedToday,
        exec.totalSaving,
      ]),
    ];

    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cbsg-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setAlertMessage('CBSG Finance portfolio export downloaded.');
    setTimeout(() => setAlertMessage(''), 4000);
  };

  const handleRefresh = () => {
    if (!refreshing) {
      loadDashboard({ isRefresh: true });
    }
  };

  return (
    <DashboardLayout>
      {/* Global alert toast */}
      {alertMessage && (
        <div className="mb-4 py-2.5 px-4 bg-[#e7f7ed] border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{alertMessage}</span>
          <button
            type="button"
            onClick={() => setAlertMessage('')}
            className="text-emerald-800 hover:text-emerald-950 ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="mb-4 py-3 px-4 bg-[#fee2e2] border border-red-200 text-[#991b1b] rounded-xl text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="px-3 py-1 rounded-lg bg-[#991b1b] text-white text-[11px] font-bold hover:bg-[#7f1d1d] transition-colors cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Gradient page header — breadcrumb + title + actions */}
      <PageHeader
        crumbs={['Home', 'Dashboard', 'Performance Overview']}
        title="Performance Overview"
        subtitle="Collections, growth and portfolio insights — all in one place"
        actions={
          <>
            {/* Refresh Button */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-medium text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer select-none disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3 h-3 text-[#f3e6d4] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>

            {/* Reports Button */}
            <button
              type="button"
              onClick={() => setActiveModal('details')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-medium text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer select-none"
            >
              <Sliders className="w-3 h-3 text-[#f3e6d4]" />
              <span>Reports</span>
            </button>

            {/* Export Data Button */}
            <button
              type="button"
              onClick={handleExport}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none disabled:opacity-60"
            >
              <Download className="w-3 h-3" />
              <span>Export data</span>
            </button>
          </>
        }
        className="mb-6"
      />

      {/* 3. Main Dashboard Grid (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ================= LEFT COLUMN (approx 5 cols on lg) ================= */}
        <div className="lg:col-span-5 space-y-5">
          {/* Hero Gradient Card: "Explore your performance" */}
          <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#f8d474] via-[#f7bc45] to-[#e89b25] shadow-xs select-none">
            {/* Top Tag */}
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2c1b15]/90 mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{data.hero.tag}</span>
            </div>

            {/* Big Headline */}
            <h3 className="text-2xl sm:text-3xl font-medium text-[#2c1b15] tracking-tight leading-tight">
              {data.hero.title} <br />
              <span className="italic font-serif font-normal text-2xl sm:text-3xl">
                {data.hero.titleEmphasis}
              </span>
            </h3>

            {/* Organization Name */}
            <p className="mt-1 text-xs text-[#2c1b15]/80 font-medium">
              {data.hero.organization}
            </p>

            {/* Bottom Deposit Book Value */}
            <div className="mt-8 flex items-baseline justify-between pt-2">
              <span className="text-xs text-[#2c1b15]/85 font-medium">
                {data.hero.depositBookLabel}
              </span>
              {loading ? (
                <span className="inline-block h-8 w-28 rounded-lg bg-[#2c1b15]/15 animate-pulse" />
              ) : (
                <span
                  className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15] tracking-tight"
                  title={data.hero.depositBookExact}
                >
                  {data.hero.depositBookValue}
                </span>
              )}
            </div>
          </div>

          {/* Portfolio Performance Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <h4 className="text-sm font-bold text-[#2c1b15] mb-4">
              Portfolio performance
            </h4>

            {/* Table Header */}
            <div className="grid grid-cols-12 pb-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#968a80] border-b border-[#f3efe6]">
              <span className="col-span-6">INDICATOR</span>
              <span className="col-span-3">VALUE</span>
              <span className="col-span-3 text-right">STATUS</span>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-[#f5f1e8]">
              {loading
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="grid grid-cols-12 py-3 items-center gap-2">
                      <span className="col-span-6 h-3.5 rounded bg-[#f3efe6] animate-pulse" />
                      <span className="col-span-3 h-3.5 rounded bg-[#f3efe6] animate-pulse" />
                      <span className="col-span-3 h-4 rounded-full bg-[#f3efe6] animate-pulse" />
                    </div>
                  ))
                : data.portfolioPerformance.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 py-3 text-xs items-center"
                    >
                      <span className="col-span-6 font-medium text-[#2c1b15]">
                        {item.indicator}
                      </span>
                      <span className="col-span-3 font-bold text-[#2c1b15]">
                        {item.value}
                      </span>
                      <div className="col-span-3 text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            item.statusVariant === 'success'
                              ? 'bg-[#e7f7ed] text-[#0f7642]'
                              : 'bg-[#fef1db] text-[#b46500]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
            </div>
          </div>

          {/* Goal progress Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <div className="text-[10.5px] font-bold text-[#8a7e75] uppercase tracking-wider mb-2">
              Goal progress
            </div>

            <div className="flex items-baseline mb-3">
              {loading ? (
                <span className="h-8 w-20 rounded-lg bg-[#f3efe6] animate-pulse" />
              ) : (
                <span className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15]">
                  {data.goalProgress.percentage}%
                </span>
              )}
              <span className="text-xs text-[#7a6e67] ml-2">
                {data.goalProgress.label}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-[#eee9df] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#c88a29] h-1.5 rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(100, Math.max(0, data.goalProgress.percentage))}%`,
                }}
              />
            </div>

            <p className="mt-3 text-[11px] text-[#8a7e75]">
              {data.goalProgress.missedWeeks} failed/reversed ·{' '}
              {data.goalProgress.scheduledInstalments} deposit instalments
            </p>
          </div>

          {/* Operations Overview Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <h4 className="text-xs font-bold text-[#8a7e75] uppercase tracking-wider mb-3">
              Operations overview
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveModal('kyc')}
                className="py-2.5 px-3 rounded-xl bg-[#f8f5ee] hover:bg-[#eee8dc] border border-[#e8e2d5] text-xs font-bold text-[#2c1b15] text-center transition-colors cursor-pointer"
              >
                {data.operationsOverview.pendingKyc} KYC pending
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('approvals')}
                className="py-2.5 px-3 rounded-xl bg-[#f8f5ee] hover:bg-[#eee8dc] border border-[#e8e2d5] text-xs font-bold text-[#2c1b15] text-center transition-colors cursor-pointer"
              >
                {data.operationsOverview.approvals} approvals
              </button>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN (approx 7 cols on lg) ================= */}
        <div className="lg:col-span-7 space-y-5">
          {/* Collection Trends Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#2c1b15]">
                Collection trends
              </h4>

              <button
                type="button"
                onClick={() => setActiveModal('details')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#e8e2d5] text-[11px] font-medium text-[#2c1b15] hover:bg-[#f8f5ee] transition-colors cursor-pointer select-none"
              >
                <SlidersHorizontal className="w-3 h-3 text-[#7a6e67]" />
                <span>Details</span>
              </button>
            </div>

            {/* Metric Display */}
            <div className="flex items-center gap-2 mb-4">
              {loading ? (
                <span className="h-7 w-24 rounded-lg bg-[#f3efe6] animate-pulse" />
              ) : (
                <span className="text-2xl font-extrabold text-[#2c1b15]">
                  {data.collectionTrends.todayAmount}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#e7f7ed] text-[#0f7642]">
                Today
              </span>
              <span className="text-xs text-[#7a6e67] ml-1">
                {data.collectionTrends.todayLabel}
              </span>
            </div>

            {/* High-Fidelity SVG Curve Chart */}
            {loading ? (
              <div className="h-[190px] rounded-xl bg-[#faf7f0] animate-pulse" />
            ) : (
              <CollectionTrendsChart
                key={chartReplayKey}
                data={data.collectionTrends}
              />
            )}
          </div>

          {/* Live Transactions Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-[#2c1b15]">
                Live transactions
              </h4>

              <button
                type="button"
                onClick={() => navigate(ROUTES.TRANSACTION_LOGS)}
                className="text-xs text-[#7a6e67] hover:text-[#2c1b15] font-medium cursor-pointer"
              >
                View all
              </button>
            </div>

            {/* Transactions Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#f3efe6] text-[10.5px] uppercase tracking-wider text-[#968a80]">
                    <th className="pb-2 font-semibold">TIME</th>
                    <th className="pb-2 font-semibold">CUSTOMER</th>
                    <th className="pb-2 font-semibold">TYPE</th>
                    <th className="pb-2 font-semibold">BY</th>
                    <th className="pb-2 font-semibold">AMOUNT</th>
                    <th className="pb-2 font-semibold text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5f1e8]">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx}>
                        <td colSpan={6} className="py-3">
                          <div className="h-4 w-full rounded bg-[#f3efe6] animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : data.liveTransactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-6 text-center text-xs text-[#8a7e75]"
                      >
                        No transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    data.liveTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="hover:bg-[#faf7f0]/60 transition-colors"
                      >
                        <td className="py-2.5 text-[#7a6e67] font-mono text-[11px] whitespace-nowrap">
                          {tx.time}
                        </td>
                        <td className="py-2.5 font-bold text-[#2c1b15] whitespace-nowrap">
                          {tx.customer}
                        </td>
                        <td className="py-2.5 text-[#5e5148] whitespace-nowrap">
                          {tx.type}
                        </td>
                        <td className="py-2.5 text-[#5e5148] whitespace-nowrap">
                          {tx.by}
                        </td>
                        <td className="py-2.5 font-bold text-[#2c1b15] font-mono whitespace-nowrap">
                          {tx.amount}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              TX_STATUS_BADGE[tx.status] ||
                              'bg-[#f3efe6] text-[#5e5148]'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Executives Card */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <h4 className="text-sm font-bold text-[#2c1b15] mb-3">
              Top executives
            </h4>

            {/* Executives Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#f3efe6] text-[10.5px] uppercase tracking-wider text-[#968a80]">
                    <th className="pb-2 font-semibold">EXECUTIVE</th>
                    <th className="pb-2 font-semibold">CUSTOMERS</th>
                    <th className="pb-2 font-semibold">COLLECTED TODAY</th>
                    <th className="pb-2 font-semibold text-right">TREND</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5f1e8]">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                      <tr key={idx}>
                        <td colSpan={4} className="py-3">
                          <div className="h-5 w-full rounded bg-[#f3efe6] animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : data.topExecutives.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-xs text-[#8a7e75]"
                      >
                        No active executives found.
                      </td>
                    </tr>
                  ) : (
                    data.topExecutives.map((exec) => (
                      <tr
                        key={exec.id}
                        className="hover:bg-[#faf7f0]/60 transition-colors"
                      >
                        <td className="py-2.5 flex items-center gap-2.5">
                          {exec.avatar ? (
                            <img
                              src={exec.avatar}
                              alt={exec.name}
                              className="w-7 h-7 rounded-full object-cover border border-[#e0d9cb]"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-[#2c1b15] text-[#cca04b] text-[11px] font-bold flex items-center justify-center shrink-0">
                              {(exec.name || 'E').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-[#2c1b15] leading-tight text-xs">
                              {exec.name}
                            </p>
                            <p className="text-[10px] text-[#85786f]">
                              {exec.role}
                            </p>
                          </div>
                        </td>
                        <td className="py-2.5 font-bold text-[#2c1b15]">
                          {exec.customers}
                        </td>
                        <td className="py-2.5 font-bold text-[#2c1b15] font-mono">
                          {exec.collectedToday}
                        </td>
                        <td className="py-2.5 text-right">
                          {/* Mini Sparkline SVG */}
                          <div className="inline-flex items-center justify-end">
                            <svg
                              className="w-12 h-4 text-[#c88a29]"
                              viewBox="0 0 48 16"
                              fill="none"
                            >
                              <path
                                d={buildSparklinePath(exec.trendPoints)}
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modal Dialogs */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#ded8cb]">
            <div className="flex items-center justify-between pb-3 border-b border-[#f0ebdF]">
              <h3 className="font-bold text-sm text-[#2c1b15]">
                {activeModal === 'kyc' &&
                  `Pending KYC Applications (${data.operationsOverview.pendingKyc})`}
                {activeModal === 'approvals' &&
                  `Pending Payout Approvals (${data.operationsOverview.approvals})`}
                {activeModal === 'details' && 'Full Portfolio Reports'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 text-xs text-[#5e5148] space-y-3">
              {activeModal === 'kyc' && (
                <>
                  {data.operationsOverview.pendingKycList.length === 0 ? (
                    <p>No pending KYC applications awaiting verification.</p>
                  ) : (
                    <>
                      <p>
                        Customers with submitted KYC records awaiting verification:
                      </p>
                      <div className="p-3 bg-[#faf8f4] rounded-xl border border-[#e8e2d5] space-y-2">
                        {data.operationsOverview.pendingKycList.map((kyc, idx) => (
                          <div
                            key={kyc.id}
                            className="flex justify-between items-center gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[#2c1b15] truncate">
                                {idx + 1}. {kyc.name}
                              </div>
                              <div className="text-[10px] text-[#8a7e75]">
                                {kyc.phone} · {kyc.submittedAt}
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#fef1db] text-[#b46500] shrink-0">
                              Pending
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {activeModal === 'approvals' && (
                <>
                  {data.operationsOverview.pendingApprovalsList.length === 0 ? (
                    <p>No pending payout requests in the approval desk.</p>
                  ) : (
                    <>
                      <p>Pending withdrawal requests awaiting settlement:</p>
                      <div className="p-3 bg-[#faf8f4] rounded-xl border border-[#e8e2d5] space-y-2.5">
                        {data.operationsOverview.pendingApprovalsList.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between items-center gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[#2c1b15] truncate">
                                {item.agentName}
                                {item.employeeId ? ` (${item.employeeId})` : ''}
                              </div>
                              <div className="text-[10px] text-[#8a7e75] truncate">
                                {item.amount} · {item.bankName}
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#fef1db] text-[#b46500] shrink-0">
                              Pending
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {activeModal === 'details' && (
                <>
                  <p>
                    Live portfolio snapshot synchronized from CBSG Finance Limited
                    production models.
                  </p>
                  <div className="p-3 bg-[#f8f5ee] rounded-xl border border-[#e8e2d5] text-[11px] space-y-1.5">
                    <div>
                      Deposit Book: <strong>{data.hero.depositBookExact}</strong>
                    </div>
                    <div>
                      Today&apos;s Collection:{' '}
                      <strong>{data.collectionTrends.todayAmount}</strong> (
                      {data.collectionTrends.todayCount} deposits)
                    </div>
                    {data.portfolioPerformance.map((item) => (
                      <div key={item.id}>
                        {item.indicator}: <strong>{item.value}</strong>
                      </div>
                    ))}
                    <div>
                      Collection Efficiency:{' '}
                      <strong>{data.goalProgress.percentage}%</strong>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-[#f0ebdF] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1.5 rounded-xl border border-[#ded8cb] text-xs font-semibold text-[#2c1b15] hover:bg-[#faf8f4] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target =
                    activeModal === 'kyc'
                      ? ROUTES.KYC_QUEUE
                      : activeModal === 'approvals'
                        ? ROUTES.PAYOUT_MANAGEMENT
                        : ROUTES.REPORTS;
                  setActiveModal(null);
                  navigate(target);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#2c1b15] text-white text-xs font-semibold hover:bg-[#1a0f0b] cursor-pointer"
              >
                {activeModal === 'kyc'
                  ? 'Open KYC Queue'
                  : activeModal === 'approvals'
                    ? 'Open Payouts'
                    : 'Open Reports'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;
