import { api } from '../../../services/api';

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

export const usersService = {
  async getUsers(params = {}, signal) {
    const { data } = await api.get('/admin/users', { params, signal });
    const payload = data?.data;
    if (Array.isArray(payload)) {
      return {
        users: payload,
        pagination: {
          page: 1,
          limit: payload.length || 10,
          total: payload.length,
          totalPages: payload.length ? 1 : 0,
        },
      };
    }
    return {
      users: Array.isArray(payload?.users) ? payload.users : [],
      pagination: payload?.pagination || {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    };
  },

  async createUser(payload) {
    const { data } = await api.post('/admin/users', payload);
    return data?.data;
  },

  async updateUser(id, payload) {
    const { data } = await api.patch(`/admin/users/${id}`, payload);
    return data?.data;
  },

  async toggleStatus(id) {
    const { data } = await api.patch(`/admin/users/${id}/status`);
    return data?.data;
  },

  async deleteUser(id) {
    await api.delete(`/admin/users/${id}`);
  },
};

export default usersService;
