import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import PayoutReviewModal from '../components/PayoutReviewModal';
import { notify } from '../../../utils/notify';
import { payoutsService } from '../services/payouts.service';

const CATEGORY_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Customers', label: 'Customers' },
  { value: 'EM', label: 'EM' },
  { value: 'Team Leads', label: 'Team Leads' },
];

const STATUS_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Settled', label: 'Settled' },
  { value: 'All', label: 'All' },
];

const PAGE_SIZE = 10;

export function PayoutManagementPage() {
  const [payouts, setPayouts] = useState(() => payoutsService.getPayouts());
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Customers' | 'EM' | 'Team Leads'
  const [statusFilter, setStatusFilter] = useState('Pending'); // 'Pending' | 'Settled' | 'All'
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');

  const filteredPayouts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return payouts.filter((p) => {
      const matchesCategory = activeTab === 'All' || p.category === activeTab;
      if (!matchesCategory) return false;

      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Pending'
          ? p.status === 'Requested' || p.status === 'Pending'
          : p.status === statusFilter;
      if (!matchesStatus) return false;

      if (!query) return true;
      return [p.beneficiary, p.type, p.category, p.status, p.comments, p.requested, p.branch, p.role]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(query));
    });
  }, [payouts, activeTab, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPayouts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPayouts = filteredPayouts.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredPayouts.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredPayouts.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setActiveTab(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleApprove = (id, comment = '') => {
    const updated = payoutsService.approvePayout(payouts, id, comment);
    setPayouts(updated);
  };

  const handleReject = (id, reason = '') => {
    const updated = payoutsService.rejectPayout(payouts, id, reason);
    setPayouts(updated);
  };

  const startEditingComment = (row) => {
    setEditingCommentId(row.id);
    setCommentDraft(row.comments && row.comments !== '—' ? row.comments : '');
  };

  const cancelEditingComment = () => {
    setEditingCommentId(null);
    setCommentDraft('');
  };

  const saveComment = (id) => {
    const updated = payoutsService.updateComment(payouts, id, commentDraft);
    setPayouts(updated);
    setEditingCommentId(null);
    setCommentDraft('');
    notify.success('Comment updated.');
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Team & Incentives', 'Payout Management']}
        title="Payout management"
        className="mb-5"
      />
      <div className="space-y-5 max-w-7xl mx-auto pb-16">
        {/* Search + Category & Status Filter Dropdowns */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8278] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search beneficiary, type, or comments"
              aria-label="Search payouts"
              className="w-full pl-9 pr-8 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] placeholder-[#a2958b] shadow-2xs focus:outline-none focus:border-[#9e6212] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <CustomSelect
              variant="compact"
              icon={Filter}
              value={activeTab}
              onChange={handleCategoryChange}
              ariaLabel="Filter payouts by category"
              options={CATEGORY_OPTIONS}
              align="right"
              className="min-w-[144px]"
            />
            <CustomSelect
              variant="compact"
              value={statusFilter}
              onChange={handleStatusChange}
              ariaLabel="Filter payouts by status"
              options={STATUS_OPTIONS}
              align="right"
              className="min-w-[128px]"
            />
          </div>
        </div>

        {/* Payouts Table (matching exact screenshot) */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
          <SmoothTableContainer>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#f0eae0] text-[10.5px] uppercase tracking-wider text-[#8f8278] font-bold">
                  <th className="py-3.5 px-4 font-semibold">Beneficiary</th>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">Requested</th>
                  <th className="py-3.5 px-4 font-semibold">Amount</th>
                  <th className="py-3.5 px-4 font-semibold">Tds</th>
                  <th className="py-3.5 px-4 font-semibold">Net</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Comments</th>
                  <th className="py-3.5 px-4 text-right font-semibold"></th>
                </tr>
              </thead>
              <tbody
                key={`${safePage}-${activeTab}-${statusFilter}-${searchQuery}`}
                className="divide-y divide-[#f7f2ea] text-xs"
              >
                {paginatedPayouts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-xs text-[#8f8278]">
                      No payout records found matching your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedPayouts.map((row, rowIndex) => (
                    <tr
                      key={row.id}
                      className="table-row-reveal hover:bg-[#faf7f2] transition-colors"
                      style={{ animationDelay: `${Math.min(rowIndex, 12) * 45}ms` }}
                    >
                      {/* Beneficiary */}
                      <td className="py-3.5 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {row.beneficiary}
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-4 text-[#73665c] font-normal whitespace-nowrap">
                        {row.type}
                      </td>

                      {/* Requested */}
                      <td className="py-3.5 px-4 text-[#443831] font-normal whitespace-nowrap">
                        {row.requested}
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {row.amount}
                      </td>

                      {/* TDS */}
                      <td className="py-3.5 px-4 text-[#73665c] font-normal whitespace-nowrap">
                        {row.tds}
                      </td>

                      {/* Net */}
                      <td className="py-3.5 px-4 font-semibold text-[#2c1b15] whitespace-nowrap">
                        {row.net}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            row.status === 'Requested'
                              ? 'bg-[#fef4e6] text-[#b86200] border border-[#fde4c4]'
                              : row.status === 'Settled'
                              ? 'bg-[#f5efe4] text-[#736357] border border-[#e8dfd2]'
                              : 'bg-[#fee2e2] text-[#991b1b] border border-[#fecaca]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      {/* Comments */}
                      <td className="py-3.5 px-4 text-[#8f8278] min-w-[200px]">
                        {editingCommentId === row.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              autoFocus
                              value={commentDraft}
                              onChange={(e) => setCommentDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  saveComment(row.id);
                                } else if (e.key === 'Escape') {
                                  cancelEditingComment();
                                }
                              }}
                              placeholder="Enter comment..."
                              aria-label={`Edit comment for ${row.beneficiary}`}
                              className="w-full min-w-[140px] px-2.5 py-1 bg-white border border-[#c88a29] rounded-lg text-xs text-[#2c1b15] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => saveComment(row.id)}
                              title="Save comment"
                              aria-label="Save comment"
                              className="p-1 rounded-lg bg-[#2c1b15] text-white hover:bg-[#432b22] cursor-pointer shrink-0"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditingComment}
                              title="Cancel edit"
                              aria-label="Cancel edit"
                              className="p-1 rounded-lg border border-[#e8e2d5] bg-white text-[#61554d] hover:text-[#2c1b15] cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2 group/comment">
                            <span className="truncate max-w-[220px]" title={row.comments}>
                              {row.comments}
                            </span>
                            <button
                              type="button"
                              onClick={() => startEditingComment(row)}
                              title="Edit comment"
                              aria-label={`Edit comment for ${row.beneficiary}`}
                              className="p-1 rounded-md text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#f2ece0] transition-colors cursor-pointer shrink-0"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {row.status === 'Requested' ? (
                          <button
                            type="button"
                            onClick={() => setSelectedPayout(row)}
                            className="px-3.5 py-1 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                          >
                            Review
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </SmoothTableContainer>
        </div>

        {/* Pagination */}
        {filteredPayouts.length > 0 && (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
            <p className="text-[11px] font-medium text-[#8a6d3b]">
              Showing <span className="font-bold text-[#2c1b15]">{rangeStart}–{rangeEnd}</span> of{' '}
              <span className="font-bold text-[#2c1b15]">{filteredPayouts.length}</span> payouts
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
                    <span key={`ellipsis-${idx}`} className="px-1 text-[11px] font-semibold text-[#8a6d3b]">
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

        {/* Maker-Checker Payout Review Modal */}
        <PayoutReviewModal
          key={selectedPayout?.id || 'none'}
          payout={selectedPayout}
          isOpen={!!selectedPayout}
          onClose={() => setSelectedPayout(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </div>
    </DashboardLayout>
  );
}

export default PayoutManagementPage;

