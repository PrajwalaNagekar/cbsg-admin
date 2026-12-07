import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  Bell,
  BellRing,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Info,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { LoadingState } from '../../../components/common/Loader';
import { notificationsService } from '../services/notifications.service';
import { timeAgo } from '../../../utils/helpers';
import { notify } from '../../../utils/notify';

const PAGE_SIZE = 15;

const AUDIENCE_OPTIONS = [
  { value: '', label: 'All Audiences' },
  { value: 'USER', label: 'Customers (USER)' },
  { value: 'MANAGER', label: 'Executive Managers' },
  { value: 'TEAM_LEAD', label: 'Team Leads' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'ADMIN', label: 'Admins' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'KYC', label: 'KYC' },
  { value: 'PAYMENT', label: 'Payment' },
  { value: 'RECIEPT', label: 'Receipt' },
  { value: 'INFO', label: 'Info' },
  { value: 'SUCCESS', label: 'Success' },
  { value: 'WARNING', label: 'Warning' },
  { value: 'ERROR', label: 'Error' },
  { value: 'SYSTEM', label: 'System' },
  { value: 'BOOKING', label: 'Booking' },
];

const DATE_PRESETS = [
  { value: 'all', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Range' },
];

const TYPE_STYLE = {
  KYC: {
    badge: 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]',
    iconBg: 'bg-[#e0f2fe] text-[#0369a1]',
    Icon: ShieldCheck,
  },
  PAYMENT: {
    badge: 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]',
    iconBg: 'bg-[#e7f7ed] text-[#0f7642]',
    Icon: CreditCard,
  },
  RECIEPT: {
    badge: 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]',
    iconBg: 'bg-[#e7f7ed] text-[#0f7642]',
    Icon: CreditCard,
  },
  SUCCESS: {
    badge: 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]',
    iconBg: 'bg-[#e7f7ed] text-[#0f7642]',
    Icon: Check,
  },
  WARNING: {
    badge: 'bg-[#fef1db] text-[#b46500] border-[#fbd398]',
    iconBg: 'bg-[#fef1db] text-[#b46500]',
    Icon: AlertTriangle,
  },
  ERROR: {
    badge: 'bg-[#fee2e2] text-[#b91c1c] border-red-200',
    iconBg: 'bg-[#fee2e2] text-[#b91c1c]',
    Icon: AlertCircle,
  },
  SYSTEM: {
    badge: 'bg-[#f3efe6] text-[#5a4e42] border-[#e8e2d5]',
    iconBg: 'bg-[#f3efe6] text-[#5a4e42]',
    Icon: Sparkles,
  },
  INFO: {
    badge: 'bg-[#fef1db] text-[#9e6212] border-[#fbd398]',
    iconBg: 'bg-[#fef1db] text-[#9e6212]',
    Icon: Info,
  },
  BOOKING: {
    badge: 'bg-[#f3e8ff] text-[#6b21a8] border-[#e9d5ff]',
    iconBg: 'bg-[#f3e8ff] text-[#6b21a8]',
    Icon: BellRing,
  },
};

const ROLE_LABEL = {
  USER: 'Customer',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
  STAFF: 'Staff',
  MANAGER: 'Executive Manager',
  TEAM_LEAD: 'Team Lead',
};

const istIsoDate = (offsetDays = 0) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === 'year').value);
  const month = Number(parts.find((p) => p.type === 'month').value);
  const day = Number(parts.find((p) => p.type === 'day').value);

  return new Date(Date.UTC(year, month - 1, day + offsetDays))
    .toISOString()
    .slice(0, 10);
};

const formatIstFull = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
};

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Filters
  const [roleFilter, setRoleFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [datePreset, setDatePreset] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  // Action loading states
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const dateRangeParams = useMemo(() => {
    if (datePreset === 'today') {
      const today = istIsoDate(0);
      return { from: today, to: today };
    }
    if (datePreset === '7d') {
      return { from: istIsoDate(-6), to: istIsoDate(0) };
    }
    if (datePreset === '30d') {
      return { from: istIsoDate(-29), to: istIsoDate(0) };
    }
    if (datePreset === 'custom') {
      return {
        from: customFrom || undefined,
        to: customTo || undefined,
      };
    }
    return { from: undefined, to: undefined };
  }, [datePreset, customFrom, customTo]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      role: roleFilter || undefined,
      type: typeFilter || undefined,
      search: debouncedSearch || undefined,
      from: dateRangeParams.from,
      to: dateRangeParams.to,
      order: sortOrder,
    }),
    [page, roleFilter, typeFilter, debouncedSearch, dateRangeParams, sortOrder]
  );

  const hasActiveFilters =
    Boolean(roleFilter) ||
    Boolean(typeFilter) ||
    datePreset !== 'all' ||
    Boolean(debouncedSearch) ||
    sortOrder !== 'desc';

  const resetFilters = () => {
    setRoleFilter('');
    setTypeFilter('');
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
    setSortOrder('desc');
    setSearchQuery('');
    setDebouncedSearch('');
    setPage(1);
  };

  const fetchList = useCallback(
    async ({ isRefresh = false } = {}) => {
      try {
        if (isRefresh) setRefreshing(true);
        const res = await notificationsService.getNotifications(queryParams);
        setNotifications(res.notifications || []);
        setPagination(
          res.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 }
        );
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to load notifications.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [queryParams]
  );

  useEffect(() => {
    let active = true;

    notificationsService
      .getNotifications(queryParams)
      .then((res) => {
        if (!active) return;
        setNotifications(res.notifications || []);
        setPagination(
          res.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 }
        );
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load notifications.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [queryParams]);

  const handleDelete = async (id) => {
    try {
      setBusyId(id);
      await notificationsService.deleteNotification(id);
      notify.success('Notification deleted.');
      await fetchList({ isRefresh: true });
    } catch (err) {
      notify.error(err.message || 'Failed to delete notification.');
    } finally {
      setBusyId('');
    }
  };

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = Math.min(page, totalPages);
  const rangeStart = pagination.total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, pagination.total);

  return (
    <DashboardLayout>
      {/* Header */}
      <PageHeader
        crumbs={['Home', 'Notifications']}
        title="Notifications Center"
        subtitle="Manage in-app alerts, filter by audience, category, or date, and broadcast Firebase push notifications"
        actions={
          <>
            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-white/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or message..."
                className="w-full bg-white/10 text-white placeholder:text-white/55 text-xs rounded-full border border-white/20 pl-9 pr-8 py-2 outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Audience filter */}
            <CustomSelect
              variant="header"
              value={roleFilter}
              onChange={(val) => {
                setRoleFilter(val);
                setPage(1);
              }}
              ariaLabel="Filter by audience"
              options={AUDIENCE_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              className="min-w-[132px]"
            />

            {/* Type filter */}
            <CustomSelect
              variant="header"
              value={typeFilter}
              onChange={(val) => {
                setTypeFilter(val);
                setPage(1);
              }}
              ariaLabel="Filter by type"
              options={TYPE_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              className="min-w-[116px]"
            />

            {/* Date filter */}
            <CustomSelect
              variant="header"
              icon={Calendar}
              value={datePreset}
              onChange={(val) => {
                setDatePreset(val);
                setPage(1);
              }}
              ariaLabel="Filter by date range"
              options={DATE_PRESETS}
              className="min-w-[126px]"
            />

            {datePreset === 'custom' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => {
                    setCustomFrom(e.target.value);
                    setPage(1);
                  }}
                  aria-label="From date"
                  className="px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-xs text-white outline-none backdrop-blur-sm focus:border-white/40 [color-scheme:dark]"
                />
                <span className="text-[11px] text-white/65">to</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => {
                    setCustomTo(e.target.value);
                    setPage(1);
                  }}
                  aria-label="To date"
                  className="px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-xs text-white outline-none backdrop-blur-sm focus:border-white/40 [color-scheme:dark]"
                />
              </div>
            )}

            {/* Sort */}
            <button
              type="button"
              onClick={() => {
                setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
                setPage(1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors backdrop-blur-sm cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#fbd398]" />
              <span>{sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#fbd398] transition-colors backdrop-blur-sm cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fetchList({ isRefresh: true })}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3.5 h-3.5 text-[#f3e6d4] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </>
        }
        className="mb-5"
      />

      {/* Error banner */}
      {error && (
        <div className="mb-5 py-3 px-4 bg-[#fee2e2] border border-red-200 text-[#991b1b] rounded-xl text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchList({ isRefresh: true })}
            className="px-3 py-1 rounded-lg bg-[#991b1b] text-white text-[11px] font-bold hover:bg-[#7f1d1d] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Notifications List Card */}
      <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
        {loading ? (
          <LoadingState className="py-16" label="Loading notifications..." />
        ) : notifications.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#faf7f0] border border-[#e8e2d5] text-[#9e6212] flex items-center justify-center mx-auto">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#2c1b15]">No notifications found</h3>
            <p className="text-xs text-[#7a6e67] max-w-sm mx-auto">
              Try clearing your filters or check back when new notifications arrive.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-[#2c1b15] text-white text-xs font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#f3efe6]">
            {notifications.map((item) => {
              const style = TYPE_STYLE[item.type] || TYPE_STYLE.INFO;
              const IconComp = style.Icon;
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-white hover:bg-[#fcfaf5] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}
                    >
                      <IconComp className="w-4.5 h-4.5" />
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#2c1b15]">
                          {item.heading}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setTypeFilter(item.type);
                            setPage(1);
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${style.badge}`}
                          title={`Filter by ${item.type}`}
                        >
                          {item.type}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRoleFilter(item.role);
                            setPage(1);
                          }}
                          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f3efe6] hover:bg-[#e8e2d5] text-[#5a4e42] cursor-pointer"
                          title={`Filter by ${ROLE_LABEL[item.role] || item.role}`}
                        >
                          {ROLE_LABEL[item.role] || item.role}
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-[#4f4338] leading-relaxed">
                        {item.body}
                      </p>

                      <p
                        className="mt-1.5 text-[11px] text-[#8a7e75] font-medium"
                        title={formatIstFull(item.createdAt)}
                      >
                        {timeAgo(item.createdAt)} · {formatIstFull(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Row Action: Delete */}
                  <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete notification"
                      className="p-2 rounded-xl border border-[#e8e2d5] bg-white hover:bg-[#fee2e2] hover:border-red-200 text-[#7a6e67] hover:text-[#b91c1c] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.total > 0 && (
          <div className="px-5 py-3.5 bg-[#faf7f0] border-t border-[#e8e2d5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6f6355]">
            <span>
              Showing <strong className="text-[#2c1b15]">{rangeStart}</strong>–
              <strong className="text-[#2c1b15]">{rangeEnd}</strong> of{' '}
              <strong className="text-[#2c1b15]">{pagination.total}</strong> notifications
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#ded8cb] bg-white text-xs font-semibold text-[#2c1b15] hover:bg-[#f6f2e9] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <span className="font-mono text-[11px] px-2">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#ded8cb] bg-white text-xs font-semibold text-[#2c1b15] hover:bg-[#f6f2e9] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default NotificationsPage;
