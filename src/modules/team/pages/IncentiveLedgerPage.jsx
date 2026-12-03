import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import { incentivesService } from '../services/incentives.service';

const PAGE_SIZE = 10;

export function IncentiveLedgerPage() {
  const [transactions] = useState(() => incentivesService.getTransactions());
  const [metrics] = useState(() => incentivesService.getMetrics());
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const hasSearch = Boolean(searchQuery.trim());

  // Filter transactions by search query
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transactions;

    return transactions.filter((tx) =>
      [tx.beneficiary, tx.source, tx.kind, tx.status, tx.date, tx.amount]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [transactions, searchQuery]);

  // Calculate dynamic metrics when searching
  const currentPayable = useMemo(
    () =>
      filteredTransactions
        .filter((tx) => tx.status === 'Payable')
        .reduce((sum, tx) => sum + tx.rawAmount, 0),
    [filteredTransactions]
  );

  const currentPaid = useMemo(
    () =>
      filteredTransactions
        .filter((tx) => tx.status === 'Paid')
        .reduce((sum, tx) => sum + tx.rawAmount, 0),
    [filteredTransactions]
  );

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredTransactions.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredTransactions.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Team & Incentives', 'Incentive Ledger']}
        title="Incentive ledger"
        subtitle={`${filteredTransactions.length} of ${transactions.length} incentive entries`}
        actions={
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
        }
        className="mb-5"
      />
      <div className="space-y-5 max-w-7xl mx-auto pb-16">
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
              {!hasSearch
                ? metrics.payable
                : `₹${currentPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            </div>
          </div>

          {/* Card 3: PAID */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
            <span className="text-[10.5px] uppercase font-bold tracking-wider text-[#8f8278]">
              Paid
            </span>
            <div className="text-2xl font-bold text-[#2c1b15] mt-1">
              {!hasSearch
                ? metrics.paid
                : `₹${currentPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            </div>
          </div>
        </div>

        {/* Incentive Ledger Table */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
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
              <tbody className="divide-y divide-[#f7f2ea] text-xs">
                {paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[#8f8278]">
                      No incentive ledger records found.
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#faf7f2] transition-colors">
                      {/* Date */}
                      <td className="py-3 px-4 text-[#443831] font-normal whitespace-nowrap">
                        {tx.date}
                      </td>

                      {/* Beneficiary */}
                      <td className="py-3 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {tx.beneficiary}
                      </td>

                      {/* Source */}
                      <td className="py-3 px-4 text-[#443831] whitespace-nowrap">{tx.source}</td>

                      {/* Kind */}
                      <td className="py-3 px-4 text-[#73665c] font-normal">{tx.kind}</td>

                      {/* Amount */}
                      <td className="py-3 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {tx.amount}
                      </td>

                      {/* Status */}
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
        </div>

        {/* Pagination */}
        {filteredTransactions.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
            <p className="text-[11px] font-medium text-[#8a6d3b]">
              Showing{' '}
              <span className="font-bold text-[#2c1b15]">
                {rangeStart}–{rangeEnd}
              </span>{' '}
              of <span className="font-bold text-[#2c1b15]">{filteredTransactions.length}</span>{' '}
              entries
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
