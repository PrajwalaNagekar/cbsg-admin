import { api } from '../../../services/api';

export const NOTIFICATIONS_UPDATED_EVENT = 'cbsg:notifications-updated';

export const notifyBadgeSync = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  }
};

export const notificationsService = {
  async getNotifications(params = {}) {
    const { data } = await api.get('/admin/notifications', { params });
    return (
      data?.data || {
        notifications: [],
        pagination: { page: 1, limit: 15, total: 0, totalPages: 0 },
        meta: { total: 0, unreadCount: 0, readCount: 0, pushEnabled: false },
      }
    );
  },

  async setReadStatus(id, isRead = true) {
    const { data } = await api.patch(`/admin/notifications/${id}/read`, {
      isRead,
    });
    notifyBadgeSync();
    return data?.data;
  },

  async markAllRead(params = {}) {
    const { data } = await api.patch('/admin/notifications/read-all', null, {
      params,
    });
    notifyBadgeSync();
    return data?.data;
  },

  async deleteNotification(id) {
    const { data } = await api.delete(`/admin/notifications/${id}`);
    notifyBadgeSync();
    return data?.data;
  },

  async sendNotification(payload) {
    const { data } = await api.post('/admin/notifications/send', payload);
    notifyBadgeSync();
    return data?.data;
  },

  async getTargetCustomers(search = '') {
    const trimmed = typeof search === 'string' ? search.trim() : '';
    const { data } = await api.get('/admin/customers', {
      params: { page: 1, limit: 50, ...(trimmed ? { search: trimmed } : {}) },
    });
    return data?.data?.customers || [];
  },

  async getTargetAgents() {
    const { data } = await api.get('/admin/agents');
    return data?.data || [];
  },

  async registerDeviceToken(fcmToken) {
    if (!fcmToken) return null;
    const { data } = await api.post('/admin/notifications/token', { fcmToken });
    return data?.data;
  },

  async unregisterDeviceToken(fcmToken) {
    if (!fcmToken) return null;
    const { data } = await api.delete('/admin/notifications/token', {
      data: { fcmToken },
    });
    return data?.data;
  },
};

export default notificationsService;

