import { api } from '../../../services/api';

export const auditService = {
  async getLogs({
    page = 1,
    limit = 10,
    search = '',
    action = 'All',
    user = 'All',
    signal,
  } = {}) {
    const params = { page, limit };
    if (search && search.trim()) params.search = search.trim();
    if (action && action !== 'All') params.action = action;
    if (user && user !== 'All') params.user = user;

    const { data } = await api.get('/admin/audit-logs', { params, signal });
    const payload = data?.data || {};

    return {
      logs: Array.isArray(payload.logs) ? payload.logs : [],
      pagination: payload.pagination || {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
      filters: payload.filters || {
        actions: [],
        users: [],
      },
    };
  },
};

export default auditService;
