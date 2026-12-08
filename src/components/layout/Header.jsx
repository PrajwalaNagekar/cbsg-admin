import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, ArrowRight } from 'lucide-react';
import { GoSidebarCollapse, GoSidebarExpand } from 'react-icons/go';
import useAuth from '../../modules/auth/hooks/useAuth';
import useClickOutside from '../../hooks/useClickOutside';
import { ROUTES } from '../../utils/constants';
import { hasPagePermission } from '../../utils/permissions';
import { timeAgo } from '../../utils/helpers';
import {
  NOTIFICATIONS_UPDATED_EVENT,
  notificationsService,
} from '../../modules/notifications/services/notifications.service';

const PAGE_TITLES = [
  { prefix: ROUTES.CUSTOMER_360, title: 'Customer 360' },
  { prefix: ROUTES.CUSTOMERS, title: 'Customer Records' },
  { prefix: ROUTES.CUSTOMER_RECORDS, title: 'Customer Records' },
  { prefix: ROUTES.KYC_QUEUE, title: 'KYC Queue' },
  { prefix: ROUTES.KYC_REVIEW, title: 'KYC Review' },
  { prefix: ROUTES.SCHEME_MASTER, title: 'Scheme Master' },
  { prefix: ROUTES.DEPOSIT_ACCOUNTS, title: 'Deposit Accounts' },
  { prefix: ROUTES.DAYBOOK, title: 'Daybook' },
  { prefix: ROUTES.TEAM_STRUCTURE, title: 'Team Structure' },
  { prefix: ROUTES.TARGETS, title: 'Add Target' },
  { prefix: ROUTES.INCENTIVE_LEDGER, title: 'Incentive Ledger' },
  { prefix: ROUTES.PAYOUT_MANAGEMENT, title: 'Payout Management' },
  { prefix: ROUTES.REPORTS, title: 'Reports & Analytics' },
  { prefix: ROUTES.REPORTS_ANALYTICS, title: 'Reports & Analytics' },
  { prefix: ROUTES.TRANSACTION_LOGS, title: 'Transaction Logs' },
  { prefix: ROUTES.BRANCHES, title: 'Branches' },
  { prefix: ROUTES.USERS_ROLES, title: 'Users & Roles' },
  { prefix: ROUTES.AUDIT_LOG, title: 'Audit Log' },
  { prefix: ROUTES.NOTIFICATIONS, title: 'Notifications' },
  { prefix: ROUTES.PROFILE, title: 'Profile' },
  { prefix: ROUTES.SETTINGS, title: 'Settings' },
  { prefix: ROUTES.COLLECTION_TRENDS, title: 'Collection Trends' },
  { prefix: ROUTES.DASHBOARD, title: 'Dashboard', exact: true },
];

const getPageTitle = (pathname) => {
  const match = PAGE_TITLES.find(
    (p) =>
      (p.exact
        ? pathname === p.prefix
        : pathname === p.prefix || pathname.startsWith(`${p.prefix}/`))
  );
  return match?.title || 'Dashboard';
};

export function Header({ setMobileOpen, toggleSidebarCollapse, collapsed = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  const canViewNotifications = hasPagePermission(user, 'notifications', 'view');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  useClickOutside(notifRef, () => setNotificationsOpen(false));

  const loadBellNotifications = useCallback(() => {
    if (!canViewNotifications) return;
    notificationsService
      .getNotifications({ page: 1, limit: 5 })
      .then((res) => {
        setNotifications(res.notifications || []);
      })
      .catch(() => {});
  }, [canViewNotifications]);

  useEffect(() => {
    loadBellNotifications();
    const handler = () => loadBellNotifications();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handler);
  }, [loadBellNotifications]);

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-6 pt-3 pb-2">
      <div className="h-14 px-3 sm:px-4 flex items-center justify-between gap-3 rounded-2xl bg-white/75 backdrop-blur-md border border-black/[0.05] shadow-[0_4px_20px_rgba(28,25,23,0.04)]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 text-[#6b635a] hover:text-[#1f1a16] rounded-xl hover:bg-[#f3f1ec] transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>

          <button
            type="button"
            onClick={toggleSidebarCollapse}
            className="hidden lg:flex p-2 text-[#6b635a] hover:text-[#1f1a16] rounded-xl hover:bg-[#f3f1ec] transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <GoSidebarExpand className="w-4.5 h-4.5" />
            ) : (
              <GoSidebarCollapse className="w-4.5 h-4.5" />
            )}
          </button>

          <h1 className="text-[15px] sm:text-base font-bold text-[#1f1a16] tracking-tight truncate">
            {pageTitle}
          </h1>
        </div>

        {canViewNotifications && (
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                const next = !notificationsOpen;
                setNotificationsOpen(next);
                if (next) loadBellNotifications();
              }}
              className="p-2.5 text-[#6b635a] hover:text-[#1f1a16] rounded-xl hover:bg-[#f3f1ec] transition-colors relative cursor-pointer"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
            >
              <Bell className="w-4.5 h-4.5" strokeWidth={1.75} />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-black/[0.06] overflow-hidden z-50">
                <div className="p-3.5 border-b border-[#eeeae3] flex items-center justify-between bg-[#faf9f7]">
                  <span className="font-bold text-xs text-ink">Notifications</span>
                  <span className="text-[10px] font-semibold text-accent-text bg-accent-soft px-2 py-0.5 rounded-full">
                    {notifications.length} recent
                  </span>
                </div>
                <div className="divide-y divide-[#f0ece4] max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-ink-muted">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate(ROUTES.NOTIFICATIONS);
                        }}
                        className="w-full text-left p-3 hover:bg-[#faf9f7] text-xs transition-colors cursor-pointer"
                      >
                        <p className="font-bold text-ink text-[11px] truncate">
                          {n.heading}
                        </p>
                        <p className="text-ink-muted text-[11px] mt-0.5 line-clamp-2">
                          {n.body}
                        </p>
                        <span className="text-[9px] text-ink-muted/70 mt-1 block">
                          {timeAgo(n.createdAt)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
                <div className="p-2.5 border-t border-[#eeeae3] bg-[#faf9f7]">
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      navigate(ROUTES.NOTIFICATIONS);
                    }}
                    className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold text-accent-dark hover:bg-[#f3f1ec] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>View all notifications</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
