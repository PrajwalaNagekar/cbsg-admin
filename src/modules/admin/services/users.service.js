// Service for Staff Users, Roles, and Dynamic Page Access Permissions

const STORAGE_KEY = 'cbsg_admin_staff_users_v1';

export const ADMIN_PAGE_GROUPS = [
  {
    group: 'Dashboard',
    pages: [
      { id: 'overview', label: 'Overview', path: '/dashboard', description: 'KPI cards, trends, and live portfolio metrics' },
      { id: 'notifications', label: 'Notifications', path: '/notifications', description: 'System alerts and event notifications' },
    ],
  },
  {
    group: 'Customers',
    pages: [
      { id: 'customers', label: 'Customer records', path: '/customers', description: 'View customer profiles, balances, and KYC status' },
      { id: 'kyc-queue', label: 'KYC queue', path: '/kyc-queue', description: 'Review, approve, or reject customer KYC submissions' },
    ],
  },
  {
    group: 'Savings',
    pages: [
      { id: 'scheme-master', label: 'Scheme master', path: '/scheme-master', description: 'Configure deposit plans, tenure, and interest rates' },
      { id: 'deposit-accounts', label: 'Deposit accounts', path: '/deposit-accounts', description: 'Track customer deposit accounts and maturity schedules' },
    ],
  },
  {
    group: 'Collections',
    pages: [
      { id: 'daybook', label: 'Daybook', path: '/daybook', description: 'Daily collection entries and reconciliation ledger' },
    ],
  },
  {
    group: 'Team & Incentives',
    pages: [
      { id: 'team-structure', label: 'Team structure', path: '/team-structure', description: 'Manage team leads, executive managers, and hierarchy' },
      { id: 'targets', label: 'Add target', path: '/targets', description: 'Create and assign target levels for field staff' },
      { id: 'incentive-ledger', label: 'Incentive ledger', path: '/incentive-ledger', description: 'Track accrued, payable, and paid team incentives' },
      { id: 'payout-management', label: 'Payout management', path: '/payout-management', description: 'Approve or reject payout settlement requests' },
    ],
  },
  {
    group: 'Reports',
    pages: [
      { id: 'reports', label: 'Reports & analytics', path: '/reports', description: 'Generate and export NBFC compliance reports' },
      { id: 'transaction-logs', label: 'Transaction logs', path: '/transaction-logs', description: 'Audit deposit, settlement, and withdrawal history' },
    ],
  },
  {
    group: 'Administration',
    pages: [
      { id: 'branches', label: 'Branches', path: '/branches', description: 'Create, edit, transfer staff, and manage branches' },
      { id: 'users-roles', label: 'Users & roles', path: '/users-roles', description: 'Manage staff credentials, roles, and page access' },
      { id: 'audit-log', label: 'Audit log', path: '/audit-log', description: 'Inspect immutable system change records' },
      { id: 'settings', label: 'Settings', path: '/settings', description: 'Company profile, security, and incentive rate rules' },
    ],
  },
];

export const ALL_ADMIN_PAGES = ADMIN_PAGE_GROUPS.flatMap((g) =>
  g.pages.map((p) => ({ ...p, group: g.group }))
);

export const buildPermissionsFromLists = (viewIds = [], editIds = []) => {
  const viewSet = new Set([...viewIds, ...editIds]);
  const editSet = new Set(editIds);
  const map = {};

  for (const page of ALL_ADMIN_PAGES) {
    map[page.id] = {
      view: viewSet.has(page.id),
      edit: editSet.has(page.id),
    };
  }
  return map;
};

export const normalizePermissions = (permissions = {}) => {
  const map = {};
  for (const page of ALL_ADMIN_PAGES) {
    const entry = permissions?.[page.id];
    const edit = Boolean(entry?.edit);
    const view = Boolean(entry?.view) || edit;
    map[page.id] = { view, edit };
  }
  return map;
};

export const summarizePermissions = (permissions = {}) => {
  const normalized = normalizePermissions(permissions);
  let readCount = 0;
  let writeCount = 0;

  for (const page of ALL_ADMIN_PAGES) {
    if (normalized[page.id].view) readCount += 1;
    if (normalized[page.id].edit) writeCount += 1;
  }

  return {
    readCount,
    writeCount,
    summary: `${readCount} Read · ${writeCount} Write`,
  };
};

const ALL_IDS = ALL_ADMIN_PAGES.map((p) => p.id);

export const INITIAL_STAFF_USERS = [
  {
    id: 'user-01',
    name: 'Sanjay Kulkarni',
    email: 'sanjay.kulkarni@cbsgfinancial.in',
    role: 'Sub-admin',
    status: 'Active',
    permissions: buildPermissionsFromLists(
      ALL_IDS.filter((id) => id !== 'settings'),
      ALL_IDS.filter((id) => !['audit-log', 'settings', 'users-roles'].includes(id))
    ),
    pageAccess: '16 Read · 14 Write',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    modules: ['Dashboard', 'Customers', 'Savings', 'Collections', 'Team & Incentives', 'Reports', 'Administration'],
  },
  {
    id: 'user-02',
    name: 'Anil Mehta',
    email: 'anil.mehta@cbsgfinancial.in',
    role: 'Branch Manager',
    status: 'Active',
    permissions: buildPermissionsFromLists(
      ['overview', 'notifications', 'customers', 'kyc-queue', 'scheme-master', 'deposit-accounts', 'daybook', 'team-structure', 'targets', 'incentive-ledger', 'transaction-logs'],
      ['overview', 'notifications', 'customers', 'kyc-queue', 'scheme-master', 'deposit-accounts', 'daybook', 'team-structure', 'targets', 'incentive-ledger']
    ),
    pageAccess: '11 Read · 10 Write',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    modules: ['Dashboard', 'Customers', 'Savings', 'Collections', 'Team'],
  },
  {
    id: 'user-03',
    name: 'Pallavi Rao',
    email: 'pallavi.rao@cbsgfinancial.in',
    role: 'Verifier',
    status: 'Active',
    permissions: buildPermissionsFromLists(
      ['overview', 'notifications', 'customers', 'kyc-queue'],
      ['notifications', 'customers', 'kyc-queue']
    ),
    pageAccess: '4 Read · 3 Write',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    modules: ['KYC Queue', 'Customer Records'],
  },
  {
    id: 'user-04',
    name: 'Harish Kale',
    email: 'harish.kale@cbsgfinancial.in',
    role: 'Approver',
    status: 'Active',
    permissions: buildPermissionsFromLists(
      ['overview', 'kyc-queue', 'payout-management', 'transaction-logs'],
      ['kyc-queue', 'payout-management']
    ),
    pageAccess: '4 Read · 2 Write',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    modules: ['Payout Management', 'KYC Queue'],
  },
  {
    id: 'user-05',
    name: 'Nisha Agarwal',
    email: 'nisha.agarwal@cbsgfinancial.in',
    role: 'Finance',
    status: 'Active',
    permissions: buildPermissionsFromLists(
      ['overview', 'scheme-master', 'deposit-accounts', 'daybook', 'incentive-ledger', 'payout-management', 'reports', 'transaction-logs', 'audit-log'],
      ['scheme-master', 'deposit-accounts', 'daybook', 'incentive-ledger', 'payout-management', 'reports', 'transaction-logs']
    ),
    pageAccess: '9 Read · 7 Write',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
    modules: ['Incentive Ledger', 'Payouts', 'Reports', 'Daybook'],
  },
];

const hydrateUser = (user) => {
  const permissions = normalizePermissions(user.permissions);
  const { summary } = summarizePermissions(permissions);
  return {
    ...user,
    permissions,
    pageAccess: user.permissions ? summary : user.pageAccess || summary,
  };
};

const readStore = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(hydrateUser);
        }
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return JSON.parse(JSON.stringify(INITIAL_STAFF_USERS)).map(hydrateUser);
};

const writeStore = (users) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    }
  } catch {
    // Ignore storage quota errors
  }
  return users;
};

export const usersService = {
  getUsers: () => readStore(),

  getUserById: (id) => readStore().find((u) => String(u.id) === String(id)) || null,

  addUser: (usersOrNewUser, maybeNewUser) => {
    const hasListArg = Array.isArray(usersOrNewUser);
    const current = hasListArg ? usersOrNewUser : readStore();
    const newUser = hydrateUser(hasListArg ? maybeNewUser : usersOrNewUser);
    const next = [...current, newUser];
    return writeStore(next);
  },

  updateUser: (usersOrId, idOrUpdates, maybeUpdates) => {
    const hasListArg = Array.isArray(usersOrId);
    const current = hasListArg ? usersOrId : readStore();
    const id = hasListArg ? idOrUpdates : usersOrId;
    const updates = hasListArg ? maybeUpdates : idOrUpdates;

    const next = current.map((u) => {
      if (String(u.id) !== String(id)) return u;
      return hydrateUser({ ...u, ...updates });
    });
    return writeStore(next);
  },

  toggleStatus: (users, id) => {
    const next = users.map((u) =>
      String(u.id) === String(id)
        ? { ...u, status: u.status === 'Active' ? 'Disabled' : 'Active' }
        : u
    );
    return writeStore(next);
  },

  deleteUser: (users, id) => {
    const next = users.filter((u) => String(u.id) !== String(id));
    return writeStore(next);
  },
};
