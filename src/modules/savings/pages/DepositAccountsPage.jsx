import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Search, X } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import TablePagination from '../../../components/common/TablePagination';
import { LoadingState } from '../../../components/common/Loader';
import { DEFAULT_PAGE_SIZE } from '../../../utils/pagination';
import {
  calculateTimeProgress,
  savingsService,
} from '../services/savings.service';

const formatINR = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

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

const compactINR = (value) => {
  const n = Number(value || 0);
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)} K`;
  return `₹${n}`;
};

export function DepositAccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalBalance: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Debounce search input before hitting the API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Any filter change returns to page 1
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);

  const fetchAccounts = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError('');
        const data = await savingsService.getDepositAccounts(
          {
            page,
            limit: pageSize,
            search: debouncedSearch || undefined,
            status: statusFilter !== 'All' ? statusFilter : undefined,
          },
          signal
        );
        if (signal?.aborted) return;
        setAccounts(data?.accounts || []);
        setPagination(
          data?.pagination || { page: 1, limit: pageSize, total: 0, totalPages: 0 }
        );
        setMeta(data?.meta || { total: 0, totalBalance: 0 });
      } catch (err) {
        if (!signal?.aborted) {
          setError(err.message || 'Failed to load deposit accounts.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, pageSize, debouncedSearch, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchAccounts(controller.signal);
    return () => controller.abort();
  }, [fetchAccounts]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleRefresh = () => fetchAccounts();

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = Math.min(page, totalPages);

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Savings', 'Deposit Accounts']}
        title="Deposit & savings accounts"
        subtitle={`${meta.total} account${meta.total === 1 ? '' : 's'} · ${compactINR(meta.totalBalance)}`}
        onRefresh={handleRefresh}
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

      {error && !loading && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
          <button type="button" className="ml-2 underline cursor-pointer" onClick={() => fetchAccounts()}>
            Retry
          </button>
        </div>
      )}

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
              key={`${safePage}-${statusFilter}-${debouncedSearch}`}
              className="divide-y divide-[#f0e4c8] table-body-reveal"
            >
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16">
                    <LoadingState label="Loading deposit accounts..." />
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-[#8a7e75]">
                    No deposit accounts found matching your criteria.
                  </td>
                </tr>
              ) : (
                accounts.map((item, rowIndex) => {
                  const info =
                    item.progressInfo ||
                    calculateTimeProgress(item.startDate, item.endDate);
                  const endLabel =
                    formatShortDate(item.endDate) !== '—'
                      ? formatShortDate(item.endDate)
                      : item.maturity;
                  const isNearing =
                    item.status === 'Nearing maturity' ||
                    (info.remainingDays > 0 && info.remainingDays <= 30);
                  const isCompleted = info.percent >= 100 || item.status === 'Matured';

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
                              isNearing || isCompleted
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
                        {item.balance ?? formatINR(item.balanceNumeric)}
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

      <TablePagination
        page={page}
        totalPages={totalPages}
        total={pagination.total}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        label="accounts"
      />
    </DashboardLayout>
  );
}

export default DepositAccountsPage;
