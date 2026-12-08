import React, { useState, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import {
  calculateTimeProgress,
  mockDepositAccounts,
} from '../services/savings.service';

const PAGE_SIZE = 10;

const formatShortDate = (value) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export function DepositAccountsPage() {
  const [accounts] = useState(() =>
    mockDepositAccounts.map((acc) => ({
      ...acc,
      progressInfo: calculateTimeProgress(acc.startDate, acc.endDate),
    }))
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Filter accounts
  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return accounts.filter((acc) => {
      const matchesSearch =
        !q ||
        acc.account.toLowerCase().includes(q) ||
        acc.customer.toLowerCase().includes(q) ||
        acc.plan.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All' ||
        acc.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [accounts, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedAccounts = filteredAccounts.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredAccounts.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredAccounts.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Savings', 'Deposit Accounts']}
        title="Deposit & savings accounts"
        subtitle="14 accounts · ₹7.72 L"
        actions={
          <>
            <div className="relative w-48 sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter account or client..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full bg-white/10 text-white placeholder:text-white/50 text-xs rounded-full border border-white/20 pl-8 pr-8 py-2 outline-none backdrop-blur-sm focus:border-white/40"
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
            <CustomSelect
              variant="header"
              value={statusFilter}
              onChange={handleStatusChange}
              ariaLabel="Filter by account status"
              options={[
                { value: 'All', label: 'All statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Nearing maturity', label: 'Nearing maturity' },
              ]}
              align="right"
              className="min-w-[144px]"
            />
          </>
        }
        className="mb-5"
      />
      {/* Page content */}

      {/* Deposit Accounts Table */}
      <div
        className="rounded-2xl border border-[#e8d9bd] overflow-hidden shadow-[0_1px_2px_rgba(44,27,21,0.05),0_8px_24px_rgba(200,138,41,0.10)]"
        style={{ backgroundColor: '#faf0da' }}
      >
        <SmoothTableContainer scrollClassName="bg-white/75">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#ecd9b8] bg-[#f3e7cf]/70 text-[10.5px] uppercase tracking-wider text-[#8a6d3b]">
                <th className="py-3.5 pl-5 pr-3 font-semibold whitespace-nowrap">ACCOUNT</th>
                <th className="py-3.5 px-3 font-semibold whitespace-nowrap">CUSTOMER</th>
                <th className="py-3.5 px-3 font-semibold whitespace-nowrap">PLAN</th>
                <th className="py-3.5 px-3 font-semibold whitespace-nowrap">START DATE</th>
                <th className="py-3.5 px-3 font-semibold whitespace-nowrap">END DATE</th>
                <th className="py-3.5 px-3 font-semibold min-w-[185px]">PROGRESS</th>
                <th className="py-3.5 px-3 font-semibold whitespace-nowrap">BALANCE</th>
                <th className="py-3.5 pr-5 pl-3 font-semibold text-right whitespace-nowrap">STATUS</th>
              </tr>
            </thead>
            <tbody
              key={`${safePage}-${statusFilter}-${searchQuery}`}
              className="divide-y divide-[#f0e4c8]"
            >
              {paginatedAccounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-[#8a7e75]">
                    No deposit accounts found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedAccounts.map((item, rowIndex) => {
                  const info =
                    item.progressInfo ||
                    calculateTimeProgress(item.startDate, item.endDate);
                  const endLabel =
                    formatShortDate(item.endDate) !== '—'
                      ? formatShortDate(item.endDate)
                      : item.maturity;
                  const isNearing = info.remainingDays > 0 && info.remainingDays <= 30;
                  const isCompleted = info.percent >= 100;

                  return (
                    <tr
                      key={item.id}
                      className="table-row-reveal hover:bg-[#f6ecd4]/70 transition-colors"
                      style={{ animationDelay: `${Math.min(rowIndex, 12) * 45}ms` }}
                    >
                      {/* ACCOUNT */}
                      <td className="py-3.5 pl-5 pr-3 font-bold text-[#2c1b15] font-mono whitespace-nowrap">
                        {item.account}
                      </td>

                      {/* CUSTOMER */}
                      <td className="py-3.5 px-3 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {item.customer}
                      </td>

                      {/* PLAN */}
                      <td className="py-3.5 px-3 text-[#5e5148] whitespace-nowrap">
                        {item.plan}
                      </td>

                      {/* START DATE */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#faf6ee] border border-[#ece3d2] text-[11px] font-medium text-[#5e5148]">
                          <Calendar className="w-3 h-3 text-[#9e6212]" />
                          {formatShortDate(item.startDate)}
                        </span>
                      </td>

                      {/* END DATE */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold w-fit ${
                              isNearing
                                ? 'bg-[#fef4e6] border-[#f6dfb8] text-[#9e6212]'
                                : 'bg-[#faf6ee] border-[#ece3d2] text-[#2c1b15]'
                            }`}
                          >
                            <Calendar className="w-3 h-3 text-[#c88a29]" />
                            {endLabel}
                          </span>
                          <span className="text-[10px] text-[#8f8278] mt-1 pl-0.5">
                            {isCompleted
                              ? 'Matured'
                              : `${info.remainingDays} days remaining`}
                          </span>
                        </div>
                      </td>

                      {/* PROGRESS */}
                      <td className="py-3.5 px-3">
                        <div
                          className="space-y-1.5"
                          title={`Start: ${formatShortDate(item.startDate)} · End: ${endLabel} · ${info.elapsedDays} of ${info.totalDays} days elapsed`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] leading-none">
                            <span className="font-bold font-mono text-[#2c1b15]">
                              {info.percent}%
                            </span>
                            <span className="text-[10px] font-medium text-[#7a6e67]">
                              {info.elapsedDays} / {info.totalDays} days
                            </span>
                          </div>
                          <div className="w-36 sm:w-44 bg-[#ece5d7] rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                isCompleted
                                  ? 'bg-[#0f7642]'
                                  : isNearing
                                  ? 'bg-[#d97706]'
                                  : 'bg-[#c88a29]'
                              }`}
                              style={{ width: `${Math.min(100, info.percent)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* BALANCE */}
                      <td className="py-3.5 px-3 font-bold text-[#2c1b15] font-mono whitespace-nowrap">
                        {item.balance}
                      </td>

                      {/* STATUS */}
                      <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            item.status === 'Active'
                              ? 'bg-[#e7f7ed] text-[#0f7642] border-[#c3eed4]'
                              : 'bg-[#fef1db] text-[#b46500] border-[#fde0b0]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </SmoothTableContainer>
      </div>

      {/* Pagination */}
      {filteredAccounts.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
          <p className="text-[11px] font-medium text-[#8a6d3b]">
            Showing{' '}
            <span className="font-bold text-[#2c1b15]">
              {rangeStart}–{rangeEnd}
            </span>{' '}
            of <span className="font-bold text-[#2c1b15]">{filteredAccounts.length}</span> accounts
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
    </DashboardLayout>
  );
}

export default DepositAccountsPage;

