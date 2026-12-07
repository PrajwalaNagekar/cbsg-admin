import { api } from '../../../services/api';

export const branchesService = {
  async getBranches(signal) {
    const { data } = await api.get('/admin/branches', { signal });
    return data?.data || [];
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
