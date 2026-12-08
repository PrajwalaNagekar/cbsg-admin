import { api } from '../../../services/api';

export const bankVerificationService = {
  async list(params = {}, signal) {
    const { data } = await api.get('/admin/agents/bank-verifications', {
      params,
      signal,
    });
    return (
      data?.data || {
        items: [],
        meta: { empty: 0, pending: 0, rejected: 0, accepted: 0, total: 0 },
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasMore: false,
        },
      }
    );
  },

  async review(id, payload) {
    const { data } = await api.patch(`/admin/agents/${id}/bank-status`, payload);
    return data?.data;
  },
};

export default bankVerificationService;
