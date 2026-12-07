import { api } from '../../../services/api';

export const transactionsService = {
  async getTransactions({
    page = 1,
    limit = 10,
    search = '',
    status = 'All',
    type = 'All',
    signal,
  } = {}) {
    const params = { page, limit };
    if (search && search.trim()) params.search = search.trim();
    if (status && status !== 'All') params.status = status;
    if (type && type !== 'All') params.type = type;

    const { data } = await api.get('/admin/transactions', { params, signal });
    const payload = data?.data || {};

    return {
      transactions: Array.isArray(payload.transactions) ? payload.transactions : [],
      pagination: payload.pagination || {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  },
};

export default transactionsService;
