import { ROUTES } from './constants.js';

export const ROUTE_TO_PAGE_ID = [
  { prefix: ROUTES.DASHBOARD, pageId: 'overview', exact: true },
  { prefix: ROUTES.COLLECTION_TRENDS, pageId: 'overview' },
  { prefix: ROUTES.NOTIFICATIONS, pageId: 'notifications' },
  { prefix: ROUTES.CUSTOMER_360, pageId: 'customers' },
  { prefix: ROUTES.CUSTOMER_RECORDS, pageId: 'customers' },
  { prefix: ROUTES.CUSTOMERS, pageId: 'customers' },
  { prefix: ROUTES.KYC_REVIEW, pageId: 'kyc-queue' },
  { prefix: ROUTES.KYC_QUEUE, pageId: 'kyc-queue' },
  { prefix: ROUTES.SCHEME_MASTER, pageId: 'scheme-master' },
  { prefix: ROUTES.DEPOSIT_ACCOUNTS, pageId: 'deposit-accounts' },
  { prefix: ROUTES.DAYBOOK, pageId: 'daybook' },
  { prefix: ROUTES.TEAM_STRUCTURE, pageId: 'team-structure' },
  { prefix: ROUTES.TARGETS, pageId: 'targets' },
  { prefix: ROUTES.INCENTIVE_LEDGER, pageId: 'incentive-ledger' },
  { prefix: ROUTES.PAYOUT_MANAGEMENT, pageId: 'payout-management' },
  { prefix: ROUTES.REPORTS_ANALYTICS, pageId: 'reports' },
  { prefix: ROUTES.REPORTS, pageId: 'reports' },
  { prefix: ROUTES.TRANSACTION_LOGS, pageId: 'transaction-logs' },
  { prefix: ROUTES.BRANCHES, pageId: 'branches' },
  { prefix: ROUTES.USERS_ROLES, pageId: 'users-roles' },
  { prefix: ROUTES.AUDIT_LOG, pageId: 'audit-log' },
  { prefix: ROUTES.SETTINGS, pageId: 'settings' },
];

export const PATH_TO_PAGE_ID = {
  [ROUTES.DASHBOARD]: 'overview',
  [ROUTES.NOTIFICATIONS]: 'notifications',
  [ROUTES.CUSTOMERS]: 'customers',
  [ROUTES.KYC_QUEUE]: 'kyc-queue',
  [ROUTES.SCHEME_MASTER]: 'scheme-master',
  [ROUTES.DEPOSIT_ACCOUNTS]: 'deposit-accounts',
  [ROUTES.DAYBOOK]: 'daybook',
  [ROUTES.TEAM_STRUCTURE]: 'team-structure',
  [ROUTES.TARGETS]: 'targets',
  [ROUTES.INCENTIVE_LEDGER]: 'incentive-ledger',
  [ROUTES.PAYOUT_MANAGEMENT]: 'payout-management',
  [ROUTES.REPORTS]: 'reports',
  [ROUTES.TRANSACTION_LOGS]: 'transaction-logs',
  [ROUTES.BRANCHES]: 'branches',
  [ROUTES.USERS_ROLES]: 'users-roles',
  [ROUTES.AUDIT_LOG]: 'audit-log',
  [ROUTES.SETTINGS]: 'settings',
};

const SIDEBAR_PRIORITY_PATHS = [
  ROUTES.DASHBOARD,
  ROUTES.NOTIFICATIONS,
  ROUTES.CUSTOMERS,
  ROUTES.KYC_QUEUE,
  ROUTES.SCHEME_MASTER,
  ROUTES.DEPOSIT_ACCOUNTS,
  ROUTES.DAYBOOK,
  ROUTES.TEAM_STRUCTURE,
  ROUTES.TARGETS,
  ROUTES.INCENTIVE_LEDGER,
  ROUTES.PAYOUT_MANAGEMENT,
  ROUTES.REPORTS,
  ROUTES.TRANSACTION_LOGS,
  ROUTES.BRANCHES,
  ROUTES.USERS_ROLES,
  ROUTES.AUDIT_LOG,
  ROUTES.SETTINGS,
];

export const isSubAdmin = (user) => user?.role === 'sub_admin';

export const getPageIdForPath = (pathname = '') => {
  if (!pathname || pathname === ROUTES.PROFILE || pathname.startsWith(`${ROUTES.PROFILE}/`)) {
    return null;
  }

  const match = ROUTE_TO_PAGE_ID.find((entry) =>
    entry.exact
      ? pathname === entry.prefix
      : pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  return match?.pageId || null;
};

// Pages where view access grants full edit capability (no separate view-only mode)
const VIEW_GRANTS_EDIT_PAGES = new Set(['scheme-master']);

export const hasPagePermission = (user, pageId, mode = 'view') => {
  if (!user) return false;
  if (!isSubAdmin(user)) return true;
  if (!pageId) return true;

  const entry = user.permissions?.[pageId];
  if (mode === 'edit' && !VIEW_GRANTS_EDIT_PAGES.has(pageId)) {
    return Boolean(entry?.edit);
  }
  return Boolean(entry?.view || entry?.edit);
};

export const canAccessPath = (user, pathname) => {
  if (!user) return false;
  if (!isSubAdmin(user)) return true;

  const pageId = getPageIdForPath(pathname);
  if (!pageId) return true;
  return hasPagePermission(user, pageId, 'view');
};

export const canEditPath = (user, pathname) => {
  if (!user) return false;
  if (!isSubAdmin(user)) return true;

  const pageId = getPageIdForPath(pathname);
  if (!pageId) return true;
  return hasPagePermission(user, pageId, 'edit');
};

export const getFirstAllowedRoute = (user) => {
  if (!user) return null;
  if (!isSubAdmin(user)) return ROUTES.DASHBOARD;

  for (const path of SIDEBAR_PRIORITY_PATHS) {
    const pageId = PATH_TO_PAGE_ID[path];
    if (hasPagePermission(user, pageId, 'view')) {
      return path;
    }
  }
  return null;
};
