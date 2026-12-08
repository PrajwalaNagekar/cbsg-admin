import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BellRing,
  ContactRound,
  BadgeCheck,
  Landmark,
  WalletCards,
  NotebookTabs,
  GitBranchPlus,
  Crosshair,
  ScrollText,
  HandCoins,
  ChartColumnIncreasing,
  FileClock,
  Building2,
  ShieldUser,
  History,
  Settings as SettingsIcon,
  X,
  LogOut,
  User,
  MoreVertical,
} from 'lucide-react';
import Logo from '../common/Logo';
import useAuth from '../../modules/auth/hooks/useAuth';
import useClickOutside from '../../hooks/useClickOutside';
import { APP_CONFIG, ROUTES } from '../../utils/constants';
import { hasPagePermission, PATH_TO_PAGE_ID } from '../../utils/permissions';
import { notify } from '../../utils/notify';
import { SidebarGroup } from './SidebarGroup';
import { SidebarItem } from './SidebarItem';
import { SidebarTooltip } from './SidebarTooltip';
import { TbGridDots } from 'react-icons/tb';
import { useSidebarBadges } from './useSidebarBadges';

const MENU_GROUPS = [
  {
    group: 'Dashboard',
    items: [
      { name: 'Overview', icon: LayoutDashboard, path: ROUTES.DASHBOARD, end: true },
      { name: 'Notifications', icon: BellRing, path: ROUTES.NOTIFICATIONS },
    ],
  },
  {
    group: 'Customers',
    items: [
      { name: 'Customer records', icon: ContactRound, path: ROUTES.CUSTOMERS },
      { name: 'KYC queue', icon: BadgeCheck, path: ROUTES.KYC_QUEUE },
    ],
  },
  {
    group: 'Savings',
    items: [
      { name: 'Scheme master', icon: Landmark, path: ROUTES.SCHEME_MASTER },
      { name: 'Deposit accounts', icon: WalletCards, path: ROUTES.DEPOSIT_ACCOUNTS },
    ],
  },
  {
    group: 'Collections',
    items: [{ name: 'Daybook', icon: NotebookTabs, path: ROUTES.DAYBOOK }],
  },
  {
    group: 'Team & Incentives',
    items: [
      { name: 'Team structure', icon: GitBranchPlus, path: ROUTES.TEAM_STRUCTURE },
      { name: 'Add target', icon: Crosshair, path: ROUTES.TARGETS },
      { name: 'Incentive ledger', icon: ScrollText, path: ROUTES.INCENTIVE_LEDGER },
      { name: 'Payout management', icon: HandCoins, path: ROUTES.PAYOUT_MANAGEMENT },
    ],
  },
  {
    group: 'Reports',
    items: [
      { name: 'Reports & analytics', icon: ChartColumnIncreasing, path: ROUTES.REPORTS },
      { name: 'Transaction logs', icon: FileClock, path: ROUTES.TRANSACTION_LOGS },
    ],
  },
  {
    group: 'Administration',
    items: [
      { name: 'Branches', icon: Building2, path: ROUTES.BRANCHES },
      { name: 'Users & roles', icon: ShieldUser, path: ROUTES.USERS_ROLES },
      { name: 'Audit log', icon: History, path: ROUTES.AUDIT_LOG },
      { name: 'Settings', icon: SettingsIcon, path: ROUTES.SETTINGS },
    ],
  },
];

const lightShell =
  'bg-[#f6f2e9] border border-[#e4d9c8] shadow-[0_10px_32px_rgba(44,27,21,0.08),0_2px_8px_rgba(44,27,21,0.04)]';
const darkShell =
  'bg-[#241710] border border-[#3a281f] shadow-[0_12px_36px_rgba(20,10,6,0.45),0_2px_10px_rgba(20,10,6,0.3)]';

let savedSidebarScrollTop = 0;

function SidebarPanel({
  collapsed,
  visualDark = false,
  isMobile = false,
  groups,
  user,
  displayName,
  displayEmail,
  displayRole,
  canViewSettings,
  onToggleCollapse,
  onNavigate,
  onCloseMobile,
  closeBtnRef,
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [scrollFades, setScrollFades] = useState({ top: false, bottom: false });
  const [accountOpen, setAccountOpen] = useState(false);
  const scrollRef = useRef(null);
  const accountRef = useRef(null);
  // Content theme follows a slightly delayed visualDark for smoother crossfade
  const dark = Boolean(visualDark) && !isMobile;

  useClickOutside(accountRef, () => setAccountOpen(false));

  const updateScrollFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 4;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 4;
    setScrollFades((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    );
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (!isMobile && savedSidebarScrollTop > 0) {
      el.scrollTop = savedSidebarScrollTop;
    } else {
      const activeItem = el.querySelector('[aria-current="page"]');
      activeItem?.scrollIntoView({ block: 'nearest' });
      if (!isMobile) savedSidebarScrollTop = el.scrollTop;
    }

    updateScrollFades();
  }, [updateScrollFades, collapsed, isMobile]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateScrollFades);
    window.addEventListener('resize', updateScrollFades);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateScrollFades);
    };
  }, [updateScrollFades]);

  const handleScroll = useCallback(() => {
    if (scrollRef.current && !isMobile) {
      savedSidebarScrollTop = scrollRef.current.scrollTop;
    }
    updateScrollFades();
  }, [updateScrollFades, isMobile]);

  const handleLogout = async () => {
    setAccountOpen(false);
    try {
      await logout();
      notify.info('You have been signed out.');
    } catch {
      notify.error('Sign out failed. Please try again.');
    }
    navigate(ROUTES.LOGIN);
  };

  const Avatar = ({ size = 'md' }) => {
    const dim = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-9 h-9 text-xs';
    if (user?.photo) {
      return (
        <img
          src={user.photo}
          alt={displayName}
          className={`${dim} rounded-full object-cover ring-2 ${
            dark ? 'ring-[#3a281f]' : 'ring-white'
          } shadow-sm`}
        />
      );
    }
    return (
      <span
        className={`${dim} rounded-full font-bold flex items-center justify-center shadow-sm ${
          dark
            ? 'bg-[#f5af38] text-[#241710] ring-2 ring-[#3a281f]'
            : 'bg-[#2c1b15] text-[#f5af38] ring-2 ring-white'
        }`}
      >
        {displayName.charAt(0).toUpperCase()}
      </span>
    );
  };

  const go = (fn) => {
    setAccountOpen(false);
    fn();
    onNavigate();
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div
        className={`flex items-center ${
          dark
            ? 'border-b border-white/8 justify-center px-2 py-3.5'
            : 'border-b border-[#e8dfd0] justify-between px-4 py-3.5'
        }`}
      >
        {!isMobile ? (
          dark ? (
            <SidebarTooltip label="Expand sidebar">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="rounded-xl cursor-pointer focus-visible:outline-none"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <Logo variant="icon-only" tone="dark" size="sm" />
              </button>
            </SidebarTooltip>
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <Logo variant="light" size="sm" />
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex p-2 rounded-xl text-[#8a6f55] hover:bg-[#efe6d8] hover:text-[#2c1b15] transition-colors cursor-pointer shrink-0"
                aria-label="Collapse sidebar"
                title="Collapse to icons"
              >
                <TbGridDots className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          )
        ) : (
          <Logo variant="light" size="sm" />
        )}

        {isMobile && (
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 text-[#8a6f55] hover:text-[#2c1b15] rounded-lg hover:bg-[#efe6d8] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav aria-label="Main navigation" className="relative flex-1 flex flex-col min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className={`sidebar-scroll flex-1 overflow-y-auto py-3 space-y-4 ${
            dark ? 'px-1.5' : 'px-2'
          }`}
        >
          {groups.length === 0 ? (
            <div
              className={`px-3 py-6 text-center text-[11px] ${
                dark ? 'text-[#9a8774]' : 'text-ink-muted'
              }`}
            >
              {dark ? '—' : 'No pages assigned to your account.'}
            </div>
          ) : dark ? (
            <ul className="flex flex-col items-center gap-1.5">
              {groups.flatMap((group) =>
                group.items.map((item) => (
                  <SidebarItem
                    key={`rail-${item.path}`}
                    item={item}
                    variant="rail"
                    onNavigate={onNavigate}
                  />
                ))
              )}
            </ul>
          ) : (
            groups.map((group) => (
              <SidebarGroup
                key={group.group}
                group={group}
                onNavigate={onNavigate}
              />
            ))
          )}
        </div>

        {scrollFades.top && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-5 z-10 bg-gradient-to-b to-transparent ${
              dark ? 'from-[#241710]' : 'from-[#f6f2e9]'
            }`}
          />
        )}
        {scrollFades.bottom && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-5 z-10 bg-gradient-to-t to-transparent ${
              dark ? 'from-[#241710]' : 'from-[#f6f2e9]'
            }`}
          />
        )}
      </nav>

      <div
        className={`relative ${
          dark
            ? 'border-t border-white/8 px-2 py-3 flex flex-col items-center gap-2'
            : 'border-t border-[#e8dfd0] px-3 py-3'
        }`}
        ref={accountRef}
      >
        {canViewSettings && dark && (
          <SidebarTooltip label="Settings">
            <button
              type="button"
              onClick={() => navigate(ROUTES.SETTINGS)}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-[#cbb8a4] hover:bg-[#3a281f] hover:text-[#f5af38] transition-colors cursor-pointer"
              aria-label="Settings"
            >
              <SettingsIcon className="w-5 h-5" strokeWidth={1.7} />
            </button>
          </SidebarTooltip>
        )}

        {dark ? (
          <button
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            className="relative rounded-full cursor-pointer"
            aria-label="Account menu"
            aria-expanded={accountOpen}
          >
            <Avatar />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#241710]" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <Avatar size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold text-[#2c1b15] truncate">
                {displayName}
              </p>
              <p className="text-[10.5px] text-[#9a8774] truncate">{displayEmail}</p>
            </div>
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              className="p-1.5 rounded-lg text-[#9a8774] hover:bg-[#efe6d8] hover:text-[#2c1b15] cursor-pointer"
              aria-label="Account options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        )}

        {accountOpen && (
          <div
            className={`absolute bottom-0 w-56 bg-white rounded-2xl shadow-xl border border-[#e4d9c8] p-2 z-[60] ${
              dark ? 'left-full ml-3' : 'left-3 right-3 w-auto'
            }`}
          >
            <div className="px-3 py-2.5 border-b border-[#eeeae3] mb-1">
              <p className="text-xs font-bold text-ink truncate">{displayName}</p>
              <p className="text-[11px] text-ink-muted truncate">{displayEmail}</p>
              <p className="text-[10px] text-[#9a8774] mt-1 font-medium">
                {displayRole}
              </p>
            </div>
            <button
              type="button"
              onClick={() => go(() => navigate(ROUTES.PROFILE))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-soft hover:text-ink hover:bg-[#f6f2e9] rounded-xl cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              My Profile
            </button>
            {canViewSettings && (
              <button
                type="button"
                onClick={() => go(() => navigate(ROUTES.SETTINGS))}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink-soft hover:text-ink hover:bg-[#f6f2e9] rounded-xl cursor-pointer"
              >
                <SettingsIcon className="w-3.5 h-3.5" />
                Settings
              </button>
            )}
            <div className="mt-1 pt-1 border-t border-[#eeeae3]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar({
  mobileOpen,
  setMobileOpen,
  collapsed = false,
  onToggleCollapse,
}) {
  const { user } = useAuth();
  const badges = useSidebarBadges();
  const asideRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastActiveEl = useRef(null);
  const [visualDark, setVisualDark] = useState(collapsed);

  // Stagger content theme vs width so open/close feels smooth
  useEffect(() => {
    if (collapsed) {
      const t = window.setTimeout(() => setVisualDark(true), 70);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setVisualDark(false), 160);
    return () => window.clearTimeout(t);
  }, [collapsed]);

  const groups = useMemo(
    () =>
      MENU_GROUPS.map((g, index) => ({
        ...g,
        index,
        items: g.items
          .filter((item) =>
            hasPagePermission(user, PATH_TO_PAGE_ID[item.path], 'view')
          )
          .map((item) => ({
            ...item,
            badge: badges[item.path] || null,
          })),
      })).filter((g) => g.items.length > 0),
    [badges, user]
  );

  const canViewSettings = hasPagePermission(user, 'settings', 'view');
  const displayName = user?.name || APP_CONFIG.DEMO_STAFF_NAME;
  const displayEmail = user?.email || '—';
  const displayRole =
    user?.assignedRole ||
    (user?.role === 'sub_admin' ? 'Sub-admin' : user?.role) ||
    APP_CONFIG.DEMO_STAFF_ROLE;

  useEffect(() => {
    if (!mobileOpen) return;

    lastActiveEl.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTarget = closeBtnRef.current || asideRef.current;
    focusTarget?.focus?.();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      lastActiveEl.current?.focus?.();
    };
  }, [mobileOpen, setMobileOpen]);

  const handleNavigate = useCallback(() => {
    setMobileOpen(false);
  }, [setMobileOpen]);

  const panelProps = {
    groups,
    user,
    displayName,
    displayEmail,
    displayRole,
    canViewSettings,
    onToggleCollapse,
    onNavigate: handleNavigate,
    onCloseMobile: () => setMobileOpen(false),
    closeBtnRef,
  };

  return (
    <>
      <div
        className={`sidebar-mobile-backdrop fixed inset-0 z-40 bg-stone-900/40 backdrop-blur-[2px] lg:hidden ${
          mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`sidebar-root sidebar-shell hidden lg:flex fixed z-50 top-3 bottom-3 left-3 flex-col rounded-[22px] overflow-hidden ${
          collapsed ? darkShell : lightShell
        } ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
      >
        <SidebarPanel
          {...panelProps}
          collapsed={collapsed}
          visualDark={visualDark}
          isMobile={false}
        />
      </aside>

      <aside
        ref={asideRef}
        tabIndex={-1}
        className={`sidebar-root sidebar-mobile-drawer lg:hidden fixed inset-y-0 left-0 z-50 w-[88%] max-w-[320px] flex flex-col ${lightShell} shadow-2xl ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarPanel
          {...panelProps}
          collapsed={false}
          visualDark={false}
          isMobile
        />
      </aside>
    </>
  );
}

export default Sidebar;
