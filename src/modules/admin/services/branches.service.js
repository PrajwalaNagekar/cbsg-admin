import { api } from '../../../services/api';

export const branchesService = {
  async getBranches(params = {}, signal) {
    // Support legacy call signature: getBranches(signal)
    if (params && typeof params.aborted === 'boolean') {
      signal = params;
      params = {};
    }

    const { data } = await api.get('/admin/branches', { params, signal });
    const payload = data?.data;
    if (Array.isArray(payload)) {
      return {
        branches: payload,
        pagination: {
          page: 1,
          limit: payload.length || 10,
          total: payload.length,
          totalPages: payload.length ? 1 : 0,
        },
      };
    }
    return {
      branches: Array.isArray(payload?.branches) ? payload.branches : [],
      pagination: payload?.pagination || {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    };
  },

  async getBranchById(id, signal) {
    const { data } = await api.get(`/admin/branches/${id}`, { signal });
    return data?.data;
  },

  async createBranch(payload) {
    const config =
      payload instanceof FormData
        ? { headers: { 'Content-Type': 'multipart/form-data' } }
        : undefined;
    const { data } = await api.post('/admin/branches', payload, config);
    return data?.data;
  },

  async updateBranch(id, payload) {
    const config =
      payload instanceof FormData
        ? { headers: { 'Content-Type': 'multipart/form-data' } }
        : undefined;
    const { data } = await api.patch(`/admin/branches/${id}`, payload, config);
    return data?.data;
  },

  async transferBranchStaff(id, targetBranchId) {
    const { data } = await api.post(`/admin/branches/${id}/transfer`, {
      targetBranchId,
    });
    return data?.data;
  },

  async deleteBranch(id, targetBranchId = null) {
    const config = targetBranchId ? { data: { targetBranchId } } : undefined;
    await api.delete(`/admin/branches/${id}`, config);
  },
};

export default branchesService;
