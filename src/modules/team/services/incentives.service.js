import { api } from '../../../services/api';

const EMPTY_METRICS = {
  accrued: '₹0.00',
  rawAccrued: 0,
  payable: '₹0.00',
  rawPayable: 0,
  paid: '₹0.00',
  rawPaid: 0,
};

export const incentivesService = {
  async getLedger({ page = 1, limit = 10, search = '', signal } = {}) {
    const params = { page, limit };
    if (search && search.trim()) {
      params.search = search.trim();
    }

    const { data } = await api.get('/admin/incentives', { params, signal });
    const payload = data?.data || {};

    return {
      entries: Array.isArray(payload.entries) ? payload.entries : [],
      pagination: payload.pagination || {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
      metrics: payload.metrics || { ...EMPTY_METRICS },
      filteredMetrics: payload.filteredMetrics || payload.metrics || { ...EMPTY_METRICS },
    };
  },
};

export default incentivesService;
