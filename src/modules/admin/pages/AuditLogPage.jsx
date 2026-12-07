import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { LoadingState } from '../../../components/common/Loader';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import AuditDetailModal from '../components/AuditDetailModal';
import { auditService } from '../services/audit.service';
import { parseAuditEntry } from '../utils/auditDiff';

const PAGE_SIZE = 10;

const USER_BADGE_CLASS = {
  'Super Admin': 'bg-[#f4ecd8] text-[#73430c] border-[#e5d4b5]',
  'Sub-Admin': 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
  Customer: 'bg-[#e7f7ed] text-[#0f7642] border-[#c3eed4]',
  self: 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
};

const ACTION_BADGE_CLASS = (action = '') => {
  const lower = action.toLowerCase();
  if (lower.includes('logged in') || lower === 'login') {
    return 'bg-[#e7f7ed] text-[#0d7a3e] border-[#c3eed4]';
  }
  if (lower.includes('logged out') || lower === 'logout') {
    return 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]';
  }
  if (lower.includes('created') || lower.includes('sent ')) {
    return 'bg-[#e7f7ed] text-[#0d7a3e] border-[#c3eed4]';
  }
  if (lower.includes('updated') || lower.includes('toggled') || lower.includes('configured')) {
    return 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
  }
  if (lower.includes('deleted')) {
    return 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]';
  }
  if (lower.includes('kyc')) return 'bg-[#fef4e6] text-[#b86200] border-[#fde4c4]';
  if (lower.includes('reassign') || lower.includes('transfer')) {
    return 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
  }
  if (lower.includes('deposit')) return 'bg-[#e7f7ed] text-[#0d7a3e] border-[#c3eed4]';
  return 'bg-[#f5f1e9] text-[#5e5148] border-[#e6dfd1]';
};

const renderInlineChangeValue = (value, maxLen = 28) => {
  if (!value || value === '—') return '—';
  return value.length > maxLen ? `${value.slice(0, maxLen)}…` : value;
};

export function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [availableFilters, setAvailableFilters] = useState({ actions: [], users: [] });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [userFilter, setUserFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchLogs = useCallback(
    async ({ isReload = false } = {}) => {
      if (isReload) setReloading(true);
      setError('');
      try {
        const res = await auditService.getLogs({
          page,
          limit: PAGE_SIZE,
          search: debouncedSearch,
          action: actionFilter,
          user: userFilter,
        });
        setLogs(res.logs);
        setPagination(res.pagination);
        setAvailableFilters(res.filters);
      } catch (err) {
        setError(err.message || 'Failed to load audit logs.');
      } finally {
        setLoading(false);
        setReloading(false);
      }
    },
    [page, debouncedSearch, actionFilter, userFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    auditService
      .getLogs({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch,
        action: actionFilter,
        user: userFilter,
        signal: controller.signal,
      })
      .then((res) => {
        if (controller.signal.aborted) return;
        setLogs(res.logs);
        setPagination(res.pagination);
        setAvailableFilters(res.filters);
        setError('');
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load audit logs.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [page, debouncedSearch, actionFilter, userFilter]);

  const enrichedEntries = useMemo(
    () => logs.map((log) => ({ log, parsed: parseAuditEntry(log) })),
    [logs]
  );

  const actionOptions = useMemo(() => {
    const items = availableFilters.actions || [];
    return [{ value: 'All', label: 'All actions' }, ...items.map((a) => ({ value: a, label: a }))];
  }, [availableFilters.actions]);

  const userOptions = useMemo(() => {
    const items = availableFilters.users || [];
    return [{ value: 'All', label: 'All users' }, ...items.map((u) => ({ value: u, label: u }))];
  }, [availableFilters.users]);

  const totalCount = pagination.total || 0;
  const totalPages = Math.max(1, pagination.totalPages || 0);
  const safePage = Math.min(page, totalPages);
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, totalCount);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleActionChange = (value) => {
    setActionFilter(value);
    setPage(1);
  };

  const handleUserChange = (value) => {
    setUserFilter(value);
    setPage(1);
  };

  return (
    <DashboardLayout pageTitle="Audit log">
      <PageHeader
        crumbs={['Home', 'Administration', 'Audit Log']}
        title="Audit log"
        subtitle={`${totalCount} audit event${totalCount === 1 ? '' : 's'} · Clear before / after comparison`}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search user, action, entity, or change"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search audit logs"
                className="w-full pl-9 pr-8 py-2 bg-white/10 border border-white/20 rounded-full text-xs text-white placeholder-white/50 focus:outline-none focus:border-white/40 backdrop-blur-sm transition-colors"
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
              value={actionFilter}
              onChange={handleActionChange}
              ariaLabel="Filter by action"
              options={actionOptions}
              className="min-w-[144px]"
            />

            <CustomSelect
              variant="header"
              value={userFilter}
              onChange={handleUserChange}
              ariaLabel="Filter by user"
              options={userOptions}
              align="right"
              className="min-w-[132px]"
            />

            <button
              type="button"
              onClick={() => fetchLogs({ isReload: true })}
              disabled={reloading || loading}
              aria-label="Reload audit logs"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-[#f3e6d4] ${reloading ? 'animate-spin' : ''}`}
              />
              <span>{reloading ? 'Reloading…' : 'Reload'}</span>
            </button>
          </>
        }
        className="mb-5"
      />

      <div className="space-y-4 max-w-7xl mx-auto pb-16">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchLogs({ isReload: true })}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Audit Log Table */}
        <div
          className="rounded-2xl border border-[#e8d9bd] overflow-hidden shadow-[0_1px_2px_rgba(44,27,21,0.05),0_8px_24px_rgba(200,138,41,0.10)]"
          style={{ backgroundColor: '#faf0da' }}
        >
          {loading ? (
            <div className="bg-white/75 py-16">
              <LoadingState label="Loading audit logs..." />
            </div>
          ) : (
            <SmoothTableContainer scrollClassName="bg-white/75">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#ecd9b8] bg-[#f3e7cf]/70 text-[10.5px] font-semibold text-[#8a6d3b] uppercase tracking-wider">
                    <th className="py-3.5 px-4 whitespace-nowrap">Timestamp</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">User</th>
                    <th className="py-3.5 px-3 min-w-[230px]">Action & Summary</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Entity</th>
                    <th className="py-3.5 px-3 min-w-[330px]">Changes (Before → After)</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e4c8]">
                  {enrichedEntries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-[#8a7e75]">
                        No audit records found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    enrichedEntries.map(({ log, parsed }) => {
                      const visibleChanges = parsed.displayChanges.slice(0, 3);
                      const remainingCount =
                        parsed.displayChanges.length - visibleChanges.length;

                      return (
                        <tr
                          key={log.id}
                          onClick={() => setSelectedEntry({ log, parsed })}
                          className="hover:bg-[#f6ecd4]/70 transition-colors align-top cursor-pointer"
                        >
                          {/* Timestamp */}
                          <td className="py-3.5 px-4 font-mono text-[11px] text-[#61554d] whitespace-nowrap">
                            {log.timestamp}
                          </td>

                          {/* User */}
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                                USER_BADGE_CLASS[log.user] ||
                                (String(log.user || '').includes('Sub-Admin')
                                  ? USER_BADGE_CLASS['Sub-Admin']
                                  : 'bg-[#f5f1e9] text-[#2c1b15] border-[#e6dfd1]')
                              }`}
                            >
                              {log.user === 'self' ? 'Customer (Self)' : log.user}
                            </span>
                          </td>

                          {/* Action + Plain-English Understanding */}
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${ACTION_BADGE_CLASS(
                                log.action
                              )}`}
                            >
                              {log.action}
                            </span>
                            <p className="mt-1.5 text-[11.5px] text-[#443831] leading-snug">
                              {parsed.summary}
                            </p>
                          </td>

                          {/* Entity */}
                          <td className="py-3.5 px-3 font-bold text-[#2c1b15] whitespace-nowrap">
                            {log.entity}
                          </td>

                          {/* Clean Field Diffs */}
                          <td className="py-3 px-3">
                            {parsed.isUnchanged ? (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#f5f1e9] border border-[#e6dfd1] text-[11px] text-[#73665c]">
                                No field value changed ({parsed.displayChanges[0]?.label}:{' '}
                                {parsed.displayChanges[0]?.after})
                              </span>
                            ) : (
                              <div className="space-y-1.5">
                                {visibleChanges.map((item) => (
                                  <div
                                    key={item.key}
                                    className="flex flex-wrap items-center gap-1.5 text-[11px]"
                                  >
                                    <span className="font-semibold text-[#5e5148] min-w-[92px]">
                                      {item.label}:
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-[#fee2e2]/80 text-[#991b1b] border border-[#fecaca] font-medium">
                                      {renderInlineChangeValue(item.before)}
                                    </span>
                                    <ArrowRight className="w-3 h-3 text-[#8f8278] shrink-0" />
                                    <span className="px-2 py-0.5 rounded-md bg-[#dcfce7]/80 text-[#166534] border border-[#bbf7d0] font-medium">
                                      {renderInlineChangeValue(item.after)}
                                    </span>
                                  </div>
                                ))}
                                {remainingCount > 0 && (
                                  <span className="inline-block text-[10.5px] font-semibold text-[#9e6212] hover:underline">
                                    +{remainingCount} more{' '}
                                    {remainingCount === 1 ? 'change' : 'changes'} — click to view
                                    all
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Inspect */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEntry({ log, parsed });
                              }}
                              title="Inspect full change details"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#e0cba4] bg-white hover:bg-[#faf7f2] text-[11px] font-semibold text-[#2c1b15] transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#9e6212]" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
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
              of <span className="font-bold text-[#2c1b15]">{totalCount}</span> audit events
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

      {/* Detailed Before / After Diff Modal */}
      <AuditDetailModal
        isOpen={Boolean(selectedEntry)}
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </DashboardLayout>
  );
}

export default AuditLogPage;
