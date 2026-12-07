import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:7080/api/v1';

// Isolated public axios instance so public /delete-account never alters admin session state
const publicApi = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

publicApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const details =
      Array.isArray(data?.errors) && data.errors.length
        ? `: ${data.errors.join(', ')}`
        : '';
    const message =
      (data?.message ? `${data.message}${details}` : null) ||
      error.message ||
      'Something went wrong. Please try again.';
    error.message = message;
    return Promise.reject(error);
  }
);

export const deleteAccountService = {
  async sendCustomerOtp(phone) {
    const { data } = await publicApi.post('/auth/customer/send-otp', { phone });
    return data?.data;
  },

  async verifyCustomerOtpAndFetchDetails({ phone, otp, id }) {
    const { data } = await publicApi.post('/auth/customer/verify-otp', {
      phone,
      otp,
      id,
    });
    const session = data?.data || {};
    const accessToken = session.accessToken;

    if (!accessToken) {
      throw new Error('Unable to verify customer session.');
    }

    const authHeaders = { Authorization: `Bearer ${accessToken}` };
    const [profileRes, dashboardRes] = await Promise.allSettled([
      publicApi.get('/customer/profile', { headers: authHeaders }),
      publicApi.get('/customer/dashboard', { headers: authHeaders }),
    ]);

    const profile =
      profileRes.status === 'fulfilled'
        ? profileRes.value.data?.data
        : session.user;

    const savings =
      dashboardRes.status === 'fulfilled'
        ? {
            monthlySaving: dashboardRes.value.data?.data?.monthlySaving || 0,
            totalSaving: dashboardRes.value.data?.data?.totalSaving || 0,
          }
        : { monthlySaving: 0, totalSaving: 0 };

    return {
      accessToken,
      kycStatus: session.status || 'PENDING',
      profile: profile || session.user,
      savings,
    };
  },

  async deleteCustomerAccount(accessToken) {
    const { data } = await publicApi.delete('/customer/profile', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return {
      ...(data?.data || {}),
      message: data?.message || 'Your account will be deleted in 48 hours',
    };
  },
};

export default deleteAccountService;

