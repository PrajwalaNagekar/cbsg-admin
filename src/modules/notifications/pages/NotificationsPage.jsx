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
  Filter,
  Info,
  Loader2,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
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

const INITIAL_COMPOSE = {
  audience: 'USER',
  accountModel: 'Customer',
  accountId: '',
  topic: '',
  type: 'INFO',
  heading: '',
  body: '',
  link: '',
  saveInApp: true,
};

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [meta, setMeta] = useState({
    total: 0,
    pushEnabled: false,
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

  // Compose Push Notification Modal
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeForm, setComposeForm] = useState(INITIAL_COMPOSE);
  const [sending, setSending] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [targetsLoading, setTargetsLoading] = useState(false);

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
        setMeta(res.meta || { total: 0, pushEnabled: false });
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
        setMeta(res.meta || { total: 0, pushEnabled: false });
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

  const openComposeModal = async () => {
    setComposeForm(INITIAL_COMPOSE);
    setComposeOpen(true);

    if (customers.length === 0 || agents.length === 0) {
      setTargetsLoading(true);
      try {
        const [customerRows, agentRows] = await Promise.all([
          notificationsService.getTargetCustomers(),
          notificationsService.getTargetAgents(),
        ]);
        setCustomers(customerRows);
        setAgents(agentRows);
      } catch {
        // Non-blocking: broadcast audiences still work even if target list fails
      } finally {
        setTargetsLoading(false);
      }
    }
  };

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

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!composeForm.heading.trim() || !composeForm.body.trim()) {
      notify.error('Title and message are required.');
      return;
    }
    if (composeForm.audience === 'SINGLE' && !composeForm.accountId) {
      notify.error('Select a target customer or agent.');
      return;
    }
    if (composeForm.audience === 'TOPIC' && !composeForm.topic.trim()) {
      notify.error('Enter an FCM topic name.');
      return;
    }

    try {
      setSending(true);
      const payload = {
        heading: composeForm.heading.trim(),
        body: composeForm.body.trim(),
        type: composeForm.type,
        audience: composeForm.audience,
        saveInApp: composeForm.saveInApp,
        ...(composeForm.link.trim() ? { link: composeForm.link.trim() } : {}),
        ...(composeForm.audience === 'SINGLE'
          ? {
              accountModel: composeForm.accountModel,
              accountId: composeForm.accountId,
            }
          : {}),
        ...(composeForm.audience === 'TOPIC'
          ? { topic: composeForm.topic.trim() }
          : {}),
      };

      const result = await notificationsService.sendNotification(payload);
      const sentCount = result?.push?.sentCount || 0;
      const reason = result?.push?.reason;
      notify.success(
        sentCount > 0
          ? `Notification sent & delivered to ${sentCount} device(s).`
          : reason
            ? `Notification saved (${reason}).`
            : 'Notification sent successfully.'
      );
      setComposeOpen(false);
      await fetchList({ isRefresh: true });
    } catch (err) {
      notify.error(err.message || 'Failed to send notification.');
    } finally {
      setSending(false);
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
            <button
              type="button"
              onClick={() => fetchList({ isRefresh: true })}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-medium text-white hover:bg-white/20 transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60"
            >
              <RotateCcw
                className={`w-3 h-3 text-[#f3e6d4] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={openComposeModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Send notification</span>
            </button>
          </>
        }
        className="mb-6"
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

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#fef1db] text-[#9e6212] flex items-center justify-center shrink-0">
            <Bell className="w-4.5 h-4.5" />
          </span>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a7e75]">
              Total Notifications
            </p>
            <p className="text-xl font-extrabold text-[#2c1b15]">{meta.total}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs flex items-center gap-3">
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              meta.pushEnabled
                ? 'bg-[#e7f7ed] text-[#0f7642]'
                : 'bg-[#f3efe6] text-[#6f6355]'
            }`}
          >
            <Send className="w-4.5 h-4.5" />
          </span>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a7e75]">
              FCM Push Engine
            </p>
            <p className="text-sm font-extrabold text-[#2c1b15]">
              {meta.pushEnabled ? 'Connected' : 'Disabled'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 mb-5 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8a7e75]">
              <Filter className="w-3.5 h-3.5 text-[#9e6212]" />
              Filter Notifications
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] hover:bg-[#f3efe6] text-[11px] font-semibold text-[#9e6212] transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="w-3.5 h-3.5 text-[#8a7e75] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or message..."
              className="w-full pl-8 pr-8 py-2 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] text-xs text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8a7e75] hover:text-[#2c1b15] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Row: Audience, Type, Date Range, Sort */}
        <div className="pt-3 border-t border-[#f3efe6] flex flex-wrap items-center gap-2.5">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by audience"
            className="px-3 py-1.5 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] text-xs font-medium text-[#2c1b15] outline-none focus:border-[#c88a29]"
          >
            {AUDIENCE_OPTIONS.map((opt) => (
              <option key={opt.value || 'all-roles'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by type"
            className="px-3 py-1.5 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] text-xs font-medium text-[#2c1b15] outline-none focus:border-[#c88a29]"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value || 'all-types'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#e8e2d5] bg-[#faf7f0]">
            <Calendar className="w-3.5 h-3.5 text-[#8a7e75]" />
            <select
              value={datePreset}
              onChange={(e) => {
                setDatePreset(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by date range"
              className="bg-transparent text-xs font-medium text-[#2c1b15] outline-none py-0.5"
            >
              {DATE_PRESETS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {datePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => {
                  setCustomFrom(e.target.value);
                  setPage(1);
                }}
                aria-label="From date"
                className="px-2.5 py-1.5 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] text-xs text-[#2c1b15] outline-none focus:border-[#c88a29]"
              />
              <span className="text-[11px] text-[#8a7e75]">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => {
                  setCustomTo(e.target.value);
                  setPage(1);
                }}
                aria-label="To date"
                className="px-2.5 py-1.5 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] text-xs text-[#2c1b15] outline-none focus:border-[#c88a29]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
              setPage(1);
            }}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e8e2d5] bg-[#faf7f0] hover:bg-[#f3efe6] text-xs font-semibold text-[#2c1b15] transition-colors cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#9e6212]" />
            <span>{sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}</span>
          </button>
        </div>
      </div>

      {/* Notifications List Card */}
      <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
        {loading ? (
          <div className="divide-y divide-[#f3efe6]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#f3efe6] animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded bg-[#f3efe6] animate-pulse" />
                  <div className="h-3 w-full max-w-lg rounded bg-[#f3efe6] animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#faf7f0] border border-[#e8e2d5] text-[#9e6212] flex items-center justify-center mx-auto">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#2c1b15]">No notifications found</h3>
            <p className="text-xs text-[#7a6e67] max-w-sm mx-auto">
              Try clearing your filters or send a new push notification to customers or field staff.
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

      {/* Send Push Notification Modal */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/45 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#ded8cb] overflow-hidden">
            <div className="px-6 py-4 bg-linear-to-r from-[#2c1b15] to-[#4a2f24] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Send className="w-4 h-4 text-[#f5bc5b]" />
                <h3 className="text-sm font-bold">Send Push Notification</h3>
              </div>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="p-1 rounded-lg text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#2c1b15] mb-1">
                    Target Audience
                  </label>
                  <select
                    value={composeForm.audience}
                    onChange={(e) =>
                      setComposeForm((prev) => ({
                        ...prev,
                        audience: e.target.value,
                        accountId: '',
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:border-[#c88a29]"
                  >
                    <option value="USER">All Customers</option>
                    <option value="MANAGER">All Executive Managers</option>
                    <option value="TEAM_LEAD">All Team Leads</option>
                    <option value="STAFF">All Field Staff</option>
                    <option value="ADMIN">Admins</option>
                    <option value="SINGLE">Specific User / Agent</option>
                    <option value="TOPIC">FCM Topic</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#2c1b15] mb-1">
                    Category
                  </label>
                  <select
                    value={composeForm.type}
                    onChange={(e) =>
                      setComposeForm((prev) => ({ ...prev, type: e.target.value }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:border-[#c88a29]"
                  >
                    {TYPE_OPTIONS.filter((t) => t.value).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {composeForm.audience === 'SINGLE' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#2c1b15] mb-1">
                      Account Type
                    </label>
                    <select
                      value={composeForm.accountModel}
                      onChange={(e) =>
                        setComposeForm((prev) => ({
                          ...prev,
                          accountModel: e.target.value,
                          accountId: '',
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:border-[#c88a29]"
                    >
                      <option value="Customer">Customer</option>
                      <option value="Agent">Agent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#2c1b15] mb-1">
                      Select {composeForm.accountModel}
                    </label>
                    <select
                      value={composeForm.accountId}
                      onChange={(e) =>
                        setComposeForm((prev) => ({
                          ...prev,
                          accountId: e.target.value,
                        }))
                      }
                      disabled={targetsLoading}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:border-[#c88a29]"
                    >
                      <option value="">
                        {targetsLoading ? 'Loading...' : 'Choose recipient'}
                      </option>
                      {(composeForm.accountModel === 'Customer'
                        ? customers
                        : agents
                      ).map((person) => (
                        <option key={person.id || person._id} value={person.id || person._id}>
                          {person.name} ({person.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {composeForm.audience === 'TOPIC' && (
                <div>
                  <label className="block font-bold text-[#2c1b15] mb-1">
                    FCM Topic Name
                  </label>
                  <input
                    type="text"
                    value={composeForm.topic}
                    onChange={(e) =>
                      setComposeForm((prev) => ({ ...prev, topic: e.target.value }))
                    }
                    placeholder="e.g. all_customers"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-[#2c1b15] mb-1">
                  Notification Title
                </label>
                <input
                  type="text"
                  value={composeForm.heading}
                  onChange={(e) =>
                    setComposeForm((prev) => ({ ...prev, heading: e.target.value }))
                  }
                  placeholder="e.g. Monthly Return Credited"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#2c1b15] mb-1">
                  Message
                </label>
                <textarea
                  rows={3}
                  value={composeForm.body}
                  onChange={(e) =>
                    setComposeForm((prev) => ({ ...prev, body: e.target.value }))
                  }
                  placeholder="Write the alert or push notification message..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29] resize-none"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4f4338] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={composeForm.saveInApp}
                  onChange={(e) =>
                    setComposeForm((prev) => ({
                      ...prev,
                      saveInApp: e.target.checked,
                    }))
                  }
                  className="accent-[#c88a29] rounded cursor-pointer"
                />
                <span>Also save to in-app notification feed</span>
              </label>

              <div className="pt-2 border-t border-[#f0ebdF] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#ded8cb] font-semibold text-[#2c1b15] hover:bg-[#faf7f0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2c1b15] hover:bg-[#1a0f0b] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {sending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#f5bc5b]" />
                  )}
                  <span>{sending ? 'Sending...' : 'Send Notification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default NotificationsPage;
