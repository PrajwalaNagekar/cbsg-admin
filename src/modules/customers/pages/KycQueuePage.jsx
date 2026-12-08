import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Eye,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  XCircle,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import DataTable from '../../../components/common/DataTable';
import { kycService } from '../services/kyc.service';
import { ROUTES } from '../../../utils/constants';

const PAGE_SIZE = 10;

// UI filter label -> backend status enum
const FILTER_TO_STATUS = {
  All: undefined,
  Approved: 'VERIFIED',
  Rejected: 'REJECTED',
  Pending: 'PENDING',
};

const STATUS_BADGE = {
  VERIFIED: 'bg-[#e7f7ed] text-[#0f7642]',
  REJECTED: 'bg-[#fee2e2] text-[#b91c1c]',
  PENDING: 'bg-[#fef1db] text-[#b46500]',
  IN_PROGRESS: 'bg-[#fef1db] text-[#b46500]',
  UNDER_REVIEW: 'bg-[#e0f2fe] text-[#0369a1]',
};

const STATUS_LABEL = {
  VERIFIED: 'Approved',
  REJECTED: 'Rejected',
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  UNDER_REVIEW: 'Under Review',
};

// Map API KYC list item -> table/review record shape
const toRecord = (kyc) => ({
  id: kyc.id,
  customerId: kyc.userId, // used by /admin/kyc/:customerId
  customer: kyc.customer?.name || 'Unknown',
  phone: kyc.customer?.phone || '—',
  email: kyc.customer?.email || '',
  avatar: kyc.customer?.photo || null,
  kycStatus: kyc.status,
  reviewReason: kyc.rejectionReason || '—',
  createdAt: kyc.createdAt,
});

export function KycQueuePage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [toastMessage, setToastMessage] = useState('');

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchKycs = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError('');
      const data = await kycService.getKycList(
        {
          page: pagination.page,
          limit: PAGE_SIZE,
          status: FILTER_TO_STATUS[selectedFilter],
          search: debouncedSearch || undefined,
        },
        signal
      );
      if (signal?.aborted) return;
      setRecords((data?.kycs || []).map(toRecord));
      setPagination(data?.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
      setMeta(data?.meta || { total: 0, pending: 0, approved: 0, rejected: 0 });
    } catch (err) {
      if (!signal?.aborted) {
        setError(err.message || 'Failed to load KYC queue.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [pagination.page, selectedFilter, debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();
    fetchKycs(controller.signal);
    return () => controller.abort();
  }, [fetchKycs]);

  // Reset to page 1 when filters/search change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [selectedFilter, debouncedSearch]);

  const openReview = (rec) => {
    navigate(ROUTES.KYC_REVIEW, { state: { record: rec } });
  };

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      headerClassName: 'pl-5 pr-3',
      cellClassName: 'pl-5 pr-3',
      render: (rec) => (
        <div className="flex items-center gap-3">
          {rec.avatar ? (
            <img
              src={rec.avatar}
              alt={rec.customer}
              className="w-8 h-8 rounded-full object-cover border border-[#e0d9cb] shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#f0ebdf] flex items-center justify-center text-[#7a6e67] text-[10px] font-bold shrink-0">
              {rec.customer.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <span className="font-bold text-[#2c1b15] block truncate">{rec.customer}</span>
            {rec.email && (
              <span className="text-[10.5px] text-[#8a7e75] block truncate">{rec.email}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      cellClassName: 'text-[#5e5148] font-mono text-[11.5px] whitespace-nowrap',
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      cellClassName: 'text-[#5e5148] whitespace-nowrap',
      render: (rec) =>
        rec.createdAt
          ? new Date(rec.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
    },
    {
      key: 'kycStatus',
      header: 'KYC Status',
      cellClassName: 'whitespace-nowrap',
      render: (rec) => (
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
            STATUS_BADGE[rec.kycStatus] || 'bg-stone-100 text-stone-600'
          }`}
        >
          {STATUS_LABEL[rec.kycStatus] || rec.kycStatus}
        </span>
      ),
    },
    {
      key: 'action',
      header: '',
      headerClassName: 'pr-5 pl-2 text-right',
      cellClassName: 'pr-5 pl-2 text-right whitespace-nowrap',
      align: 'right',
      render: (rec) => (
        <button
          type="button"
          title="View"
          aria-label="View KYC"
          onClick={(e) => {
            e.stopPropagation();
            openReview(rec);
          }}
          className="p-1.5 text-stone-400 hover:text-[#2c1b15] rounded-lg cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Customers', 'KYC Queue']}
        title="KYC approval queue"
        subtitle={`${meta.total} customer records`}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search customer name, email or phone"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 text-white placeholder:text-white/50 text-xs rounded-full border border-white/20 pl-9 pr-8 py-2 transition-all outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <CustomSelect
              variant="header"
              value={selectedFilter}
              onChange={setSelectedFilter}
              ariaLabel="KYC status"
              options={['All', 'Approved', 'Rejected', 'Pending']}
              className="min-w-[128px]"
            />
          </>
        }
        className="mb-5"
      />
      {/* Page content */}

      {/* Global Toast */}
      {toastMessage && (
        <div className="mb-4 py-2.5 px-4 bg-[#e7f7ed] border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-emerald-800 hover:text-emerald-950 ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Metric Statistics Cards (from API meta) — click to filter */}
      <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs mb-5 p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: 'Total',
              value: meta.total,
              icon: Users,
              iconClass: 'bg-[#f0ebdf] text-[#7a6e67]',
              barClass: 'bg-[#7a6e67]',
              filter: 'All',
            },
            {
              label: 'Approved',
              value: meta.approved,
              icon: CheckCircle2,
              iconClass: 'bg-[#e7f7ed] text-[#0f7642]',
              barClass: 'bg-[#22c55e]',
              filter: 'Approved',
            },
            {
              label: 'Rejected',
              value: meta.rejected,
              icon: XCircle,
              iconClass: 'bg-[#fee2e2] text-[#b91c1c]',
              barClass: 'bg-[#ef4444]',
              filter: 'Rejected',
            },
            {
              label: 'Pending',
              value: meta.pending,
              icon: Clock,
              iconClass: 'bg-[#fef1db] text-[#b46500]',
              barClass: 'bg-[#f59e0b]',
              filter: 'Pending',
            },
          ].map(({ label, value, icon: Icon, iconClass, barClass, filter }) => {
            const active = selectedFilter === filter;
            const share = meta.total > 0 ? Math.round(((value ?? 0) / meta.total) * 100) : 0;
            return (
              <button
                key={label}
                type="button"
                onClick={() =>
                  setSelectedFilter(active && filter !== 'All' ? 'All' : filter)
                }
                title={filter === 'All' ? 'Show all records' : `Filter: ${label}`}
                className={`group relative flex flex-col gap-3 p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                  active
                    ? 'border-transparent shadow-lg shadow-[#2c1b15]/10 bg-[linear-gradient(#faf7f0,#faf7f0)_padding-box,linear-gradient(135deg,#2c1b15_0%,#b8a98f_45%,#2c1b15_100%)_border-box] bg-origin-border'
                    : 'border-[#e8e2d5] bg-white hover:border-[#cfc6b4] hover:shadow-xl hover:shadow-[#2c1b15]/10 hover:-translate-y-1'
                }`}
              >
                {/* Shine sweep on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[120%]"
                />
                {/* Active gradient glow at top edge */}
                {active && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#b8a98f] to-transparent"
                  />
                )}
                <div className="relative flex items-start justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${iconClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  {active && filter !== 'All' && (
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-[#2c1b15] text-white text-[9px] font-bold uppercase tracking-wider">
                      Active
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="text-[11px] font-semibold text-[#7a6e67] uppercase tracking-wider block">
                    {label}
                  </span>
                  <span className="text-2xl sm:text-[28px] font-extrabold text-[#2c1b15] tracking-tight leading-tight">
                    {value ?? 0}
                  </span>
                </div>
                <div className="relative mt-auto">
                  <div className="h-1.5 w-full rounded-full bg-[#f0ebdf] overflow-hidden">
                    <div
                      className={`stat-bar-fill h-full rounded-full transition-all duration-500 ${barClass}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#a89c92] mt-1.5 block">
                    {share}% of total
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* KYC Approval Queue Table */}
      {error && !loading ? (
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-12 text-center">
          <p className="text-xs text-rose-600 mb-3">{error}</p>
          <button
            type="button"
            onClick={fetchKycs}
            className="px-4 py-2 bg-[#2c1b15] text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={records}
            loading={loading}
            loadingMessage="Loading KYC queue..."
            emptyMessage="No KYC records match your criteria."
            staggerRows
          />

          {/* Pagination */}
          {!loading && pagination.total > 0 && (() => {
            const totalPages = Math.max(1, pagination.totalPages || 1);
            const safePage = Math.min(pagination.page, totalPages);
            const rangeStart = (safePage - 1) * PAGE_SIZE + 1;
            const rangeEnd = Math.min(safePage * PAGE_SIZE, pagination.total);
            const goToPage = (n) =>
              setPagination((prev) => ({ ...prev, page: n }));

            return (
              <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
                <p className="text-[11px] font-medium text-[#8a6d3b]">
                  Showing{' '}
                  <span className="font-bold text-[#2c1b15]">{rangeStart}–{rangeEnd}</span>{' '}
                  of <span className="font-bold text-[#2c1b15]">{pagination.total}</span>{' '}
                  records
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(Math.max(1, safePage - 1))}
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
                        <span key={`ellipsis-${idx}`} className="px-1 text-[11px] font-semibold text-[#8a6d3b]">
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => goToPage(item)}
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
                    onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                    disabled={safePage >= totalPages}
                    aria-label="Next page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}
        </>
      )}
    </DashboardLayout>
  );
}

export default KycQueuePage;
