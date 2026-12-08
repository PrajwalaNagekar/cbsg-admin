import { api } from '../../../services/api';

export const settingsService = {
  async getSettings(signal) {
    const { data } = await api.get('/admin/settings', { signal });
    return (
      data?.data || {
        teamLeadMinWithdrawal: 1000,
        managerMinWithdrawal: 1000,
        maxWithdrawalAmount: 0,
      }
    );
  },

  async updateSettings(payload) {
    const { data } = await api.patch('/admin/settings', payload);
    return data?.data;
  },
};

export default settingsService;
