import { api } from '../../../services/api';

export const targetsService = {
  async getTargets(params = {}, signal) {
    const { data } = await api.get('/admin/targets', { params, signal });
    return data?.data || { targets: [], pagination: {}, meta: { total: 0 } };
  },

  async createTarget(payload) {
    const { data } = await api.post('/admin/targets', payload);
    return data?.data;
  },

  async updateTarget(id, payload) {
    const { data } = await api.patch(`/admin/targets/${id}`, payload);
    return data?.data;
  },

  async deleteTarget(id) {
    await api.delete(`/admin/targets/${id}`);
  },
};

export default targetsService;
