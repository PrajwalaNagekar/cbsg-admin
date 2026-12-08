import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Landmark,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import SideDrawer from '../../../components/common/SideDrawer';
import CustomSelect from '../../../components/common/CustomSelect';
import { LoadingState } from '../../../components/common/Loader';
import { notify } from '../../../utils/notify';
import { bankVerificationService } from '../services/bankVerification.service';
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_SELECT_OPTIONS,
  normalizePageSize,
} from '../../../utils/pagination';

const FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'empty', label: 'Empty' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'all', label: 'All' },
];

const STATUS_STYLE = {
  empty: 'bg-[#f3efe6] text-[#8a7e75] border-[#e6dfd1]',
  pending: 'bg-[#fef4e6] text-[#b86200] border-[#fde4c4]',
  rejected: 'bg-[#fee2e2] text-[#b91c1c] border-[#fecaca]',
  accepted: 'bg-[#e7f7ed] text-[#0d7a3e] border-[#c3eed4]',
};

const roleLabel = (role) =>
  role === 'team_lead' ? 'Team Lead' : 'Executive Manager';

export function BankVerificationDrawer({ isOpen, onClose }) {
  const [status, setStatus] = useState('pending');
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({
    empty: 0,
    pending: 0,
    rejected: 0,
    accepted: 0,
    total: 0,
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const scrollRef = useRef(null);
  const sentinelRef = useRef(null);
  const loadingMoreRef = useRef(false);
  const requestIdRef = useRef(0);

  const applyPageResult = useCallback((data, nextPage, append) => {
    const nextItems = Array.isArray(data.items) ? data.items : [];
    setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
    setMeta(
      data.meta || {
        empty: 0,
        pending: 0,
        rejected: 0,
        accepted: 0,
        total: 0,
      }
    );
    setPage(nextPage);
    setHasMore(Boolean(data.pagination?.hasMore));
    setError('');
  }, []);

  const loadPage = useCallback(
    async ({ page: nextPage, append = false, signal } = {}) => {
      const requestId = ++requestIdRef.current;
      if (append) {
        if (loadingMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const data = await bankVerificationService.list(
          { status, page: nextPage, limit: pageSize },
          signal
        );
        if (signal?.aborted || requestId !== requestIdRef.current) return;
        applyPageResult(data, nextPage, append);
      } catch (err) {
        if (signal?.aborted || requestId !== requestIdRef.current) return;
        if (!append) {
          setItems([]);
          setHasMore(false);
        }
        setError(err.message || 'Failed to load bank verifications.');
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    [status, pageSize, applyPageResult]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const controller = new AbortController();
    setPage(1);
    setHasMore(false);
    setItems([]);
    loadPage({ page: 1, append: false, signal: controller.signal });
    return () => controller.abort();
  }, [isOpen, status, pageSize, loadPage]);

  const handleListScroll = () => {
    const root = scrollRef.current;
    if (!root || !hasMore || loading || loadingMore || loadingMoreRef.current) return;
    const remaining = root.scrollHeight - root.scrollTop - root.clientHeight;
    if (remaining < 120) {
      loadPage({ page: page + 1, append: true });
    }
  };

  useEffect(() => {
    if (!isOpen || !hasMore || loading || loadingMore) return undefined;
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadPage({ page: page + 1, append: true });
        }
      },
      { root, rootMargin: '140px', threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isOpen, hasMore, loading, loadingMore, page, loadPage, items.length]);

  const handleRefresh = () => {
    setPage(1);
    setHasMore(false);
    loadPage({ page: 1, append: false });
  };

  const removeOrReload = async () => {
    // After accept/reject, reload from page 1 so filters/meta stay correct
    await loadPage({ page: 1, append: false });
  };

  const handleAccept = async (item) => {
    try {
      setActingId(item.id);
      await bankVerificationService.review(item.id, { status: 'accepted' });
      notify.success(`Accepted bank account for ${item.name}.`);
      setRejectingId(null);
      setRejectReason('');
      await removeOrReload();
    } catch (err) {
      notify.error(err.message || 'Failed to accept bank account.');
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (item) => {
    if (!rejectReason.trim()) {
      notify.error('Rejection reason is required.');
      return;
    }
    try {
      setActingId(item.id);
      await bankVerificationService.review(item.id, {
        status: 'rejected',
        reason: rejectReason.trim(),
      });
      notify.success(`Rejected bank account for ${item.name}.`);
      setRejectingId(null);
      setRejectReason('');
      await removeOrReload();
    } catch (err) {
      notify.error(err.message || 'Failed to reject bank account.');
    } finally {
      setActingId(null);
    }
  };

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      width="lg"
      title="Bank verification"
      subtitle={`${meta.pending} pending · ${meta.accepted} accepted · ${meta.rejected} rejected · ${meta.empty} empty`}
      bodyClassName="p-0 !overflow-hidden flex flex-col min-h-0"
    >
      <div className="shrink-0 border-b border-[#f0eae0] px-5 py-3 flex flex-wrap items-center gap-2 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            variant="compact"
            value={status}
            onChange={setStatus}
            ariaLabel="Filter bank status"
            options={FILTERS}
            className="min-w-[140px]"
          />
          <div className="inline-flex items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8a6d3b]">
              Rows
            </span>
            <CustomSelect
              variant="compact"
              value={String(normalizePageSize(pageSize))}
              onChange={(value) => setPageSize(normalizePageSize(value))}
              ariaLabel="Rows per page"
              options={PAGE_SIZE_SELECT_OPTIONS}
              className="min-w-[72px]"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e0cba4] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5e4a2a] hover:bg-[#faf7f2] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleListScroll}
        className="min-h-0 flex-1 overflow-y-auto px-5 py-4 space-y-3"
      >
        {loading && items.length === 0 ? (
          <div className="py-16">
            <LoadingState label="Loading bank accounts..." />
          </div>
        ) : error && items.length === 0 ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
            <button
              type="button"
              className="ml-2 underline cursor-pointer"
              onClick={handleRefresh}
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#e4dccd] bg-[#fcfaf6] py-14 text-center">
            <Landmark className="mx-auto h-6 w-6 text-[#c8b9a2]" />
            <p className="mt-2 text-xs font-semibold text-[#5e5148]">
              No {status === 'all' ? '' : status} bank accounts
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {items.map((item) => {
                const style = STATUS_STYLE[item.bankStatus] || STATUS_STYLE.empty;
                const busy = actingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#ece5d8] bg-[#fcfaf6] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover border border-[#e8e2d5]"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2c1b15] text-[11px] font-bold text-[#cca04b]">
                            {(item.name || 'A').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#2c1b15]">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-[#8f8278]">
                            {roleLabel(item.role)}
                            {item.employeeId ? ` · ${item.employeeId}` : ''}
                            {item.branch?.name ? ` · ${item.branch.name}` : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${style}`}
                      >
                        {item.bankStatus}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-[#efe9dc] bg-white p-2.5 text-[11px] sm:grid-cols-3">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                          Bank
                        </span>
                        <span className="font-semibold text-[#2c1b15]">
                          {item.bankName || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                          Account
                        </span>
                        <span className="font-mono font-semibold text-[#2c1b15] break-all">
                          {item.accountNumber || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                          IFSC
                        </span>
                        <span className="font-mono font-semibold text-[#2c1b15]">
                          {item.ifscCode || '—'}
                        </span>
                      </div>
                    </div>

                    {item.bankStatus === 'rejected' && item.bankRejectionReason && (
                      <p className="mt-2 text-[11px] text-rose-700">
                        Reason: {item.bankRejectionReason}
                      </p>
                    )}

                    {item.bankStatus === 'pending' && (
                      <div className="mt-3 space-y-2">
                        {rejectingId === item.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              rows={2}
                              placeholder="Rejection reason"
                              className="w-full rounded-xl border border-[#e8e2d5] bg-white px-3 py-2 text-xs text-[#2c1b15] outline-none focus:border-[#c88a29]"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleReject(item)}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <X className="h-3.5 w-3.5" />
                                )}
                                Confirm reject
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingId(null);
                                  setRejectReason('');
                                }}
                                className="rounded-lg border border-[#e8e2d5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5e5148] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleAccept(item)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0d7a3e] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setRejectingId(item.id);
                                setRejectReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div ref={sentinelRef} className="h-4 w-full" aria-hidden="true" />

            {loadingMore && (
              <div className="flex items-center justify-center gap-2 py-3 text-[11px] font-semibold text-[#8a6d3b]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading more…
              </div>
            )}

            {!hasMore && items.length > 0 && (
              <p className="pb-2 text-center text-[10px] font-medium text-[#a2958b]">
                End of list
              </p>
            )}
          </>
        )}
      </div>
    </SideDrawer>
  );
}

export default BankVerificationDrawer;
