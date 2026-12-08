import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Search, X } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import { LoadingState } from '../../../components/common/Loader';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import { incentivesService } from '../services/incentives.service';

const PAGE_SIZE = 10;

const EMPTY_METRICS = {
  accrued: '₹0.00',
  rawAccrued: 0,
  payable: '₹0.00',
  rawPayable: 0,
  paid: '₹0.00',
  rawPaid: 0,
};

export function IncentiveLedgerPage() {
  const [entries, setEntries] = useState([]);
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [filteredMetrics, setFilteredMetrics] = useState(EMPTY_METRICS);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchLedger = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (isRefresh) setRefreshing(true);
      setError('');
      try {
        const res = await incentivesService.getLedger({
          page,
          limit: PAGE_SIZE,
          search: debouncedSearch,
        });
        setEntries(res.entries);
        setMetrics(res.metrics);
        setFilteredMetrics(res.filteredMetrics);
        setPagination(res.pagination);
      } catch (err) {
        setError(err.message || 'Failed to load incentive ledger.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, debouncedSearch]
  );

  useEffect(() => {
    const controller = new AbortController();
    incentivesService
      .getLedger({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch,
        signal: controller.signal,
      })
      .then((res) => {
        if (controller.signal.aborted) return;
        setEntries(res.entries);
        setMetrics(res.metrics);
        setFilteredMetrics(res.filteredMetrics);
        setPagination(res.pagination);
        setError('');
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load incentive ledger.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [page, debouncedSearch]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const hasSearch = Boolean(debouncedSearch);
  const totalCount = pagination.total || 0;
  const totalPages = Math.max(1, pagination.totalPages || 0);
  const safePage = Math.min(page, totalPages);
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, totalCount);

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Team & Incentives', 'Incentive Ledger']}
        title="Incentive ledger"
        subtitle={`${totalCount} incentive entr${totalCount === 1 ? 'y' : 'ies'}`}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search beneficiary, source, kind, status"
                aria-label="Search incentive ledger"
                className="w-full bg-white/10 text-white placeholder:text-white/50 text-xs rounded-full border border-white/20 pl-9 pr-8 py-2 outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => fetchLedger({ isRefresh: true })}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-[#f3e6d4] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        }
        className="mb-5"
      />

      <div className="space-y-5 max-w-7xl mx-auto pb-16">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchLedger({ isRefresh: true })}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* 3 Summary Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: ACCRUED */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Accrued
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">{metrics.accrued}</div>
          </div>

          {/* Card 2: PAYABLE (Signature Golden Card) */}
          <div className="bg-gradient-to-r from-[#dca74d] to-[#e8bb65] rounded-2xl p-5 shadow-2xs border border-[#d29b3f]/30">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#452814]">
              Payable
            </span>
            <div className="text-2xl font-bold text-[#2d1808] mt-1">
              {hasSearch ? filteredMetrics.payable : metrics.payable}
            </div>
          </div>

          {/* Card 3: PAID */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Paid
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">
              {hasSearch ? filteredMetrics.paid : metrics.paid}
            </div>
          </div>
        </div>

        {/* Incentive Ledger Table */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
          {loading ? (
            <div className="py-16">
              <LoadingState label="Loading incentive ledger..." />
            </div>
          ) : (
            <SmoothTableContainer>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#f0eae0] text-[10.5px] uppercase tracking-wider text-[#8f8278] font-bold">
                    <th className="py-3.5 px-4 font-semibold">Date</th>
                    <th className="py-3.5 px-4 font-semibold">Beneficiary</th>
                    <th className="py-3.5 px-4 font-semibold">Source</th>
                    <th className="py-3.5 px-4 font-semibold">Kind</th>
                    <th className="py-3.5 px-4 font-semibold">Amount</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody
                  key={`${page}-${debouncedSearch}`}
                  className="divide-y divide-[#f7f2ea] text-xs"
                >
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[#8f8278]">
                        {hasSearch
                          ? 'No incentive ledger records found matching your search.'
                          : 'No incentive ledger records yet.'}
                      </td>
                    </tr>
                  ) : (
                    entries.map((tx, rowIndex) => (
                      <tr
                        key={tx.id}
                        className="table-row-reveal hover:bg-[#faf7f2] transition-colors"
                        style={{ animationDelay: `${Math.min(rowIndex, 12) * 45}ms` }}
                      >
                        <td className="py-3 px-4 text-[#443831] font-normal whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                          <span>{tx.beneficiary}</span>
                          {tx.beneficiaryRole && (
                            <span className="ml-1.5 text-[10px] font-normal text-[#8f8278]">
                              · {tx.beneficiaryRole}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#443831] whitespace-nowrap">{tx.source}</td>
                        <td className="py-3 px-4 text-[#73665c] font-normal whitespace-nowrap">
                          {tx.kind}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                          {tx.amount}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              tx.status === 'Payable'
                                ? 'bg-[#fef4e6] text-[#b86200] border border-[#fde4c4]'
                                : 'bg-[#e7f7ed] text-[#0d7a3e] border border-[#c3eed4]'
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
            </SmoothTableContainer>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
            <p className="text-[11px] font-medium text-[#8a6d3b]">
              Showing{' '}
              <span className="font-bold text-[#2c1b15]">
                {rangeStart}–{rangeEnd}
              </span>{' '}
              of <span className="font-bold text-[#2c1b15]">{totalCount}</span>{' '}
              entr{totalCount === 1 ? 'y' : 'ies'}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Previous page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                .reduce((acc, n, idx, arr) => {
                  if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
                  acc.push(n);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '…' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-[11px] font-semibold text-[#8a6d3b]"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === safePage ? 'page' : undefined}
                      className={`h-8 min-w-8 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        item === safePage
                          ? 'bg-[#2c1b15] text-white shadow-xs'
                          : 'border border-[#e0cba4] bg-white/70 text-[#5e4a2a] hover:bg-white'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Next page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default IncentiveLedgerPage;
