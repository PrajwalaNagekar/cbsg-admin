import { api } from '../../../services/api';
import storageService from '../../../services/storage.service';
import { requestWebFcmToken } from '../../../config/firebase';
import { notificationsService } from '../../notifications/services/notifications.service';
import { STORAGE_KEYS } from '../../../utils/constants';

class AuthService {
  /**
   * Step 1: Staff Sign In with Email & Password
   * POST /auth/admin/login -> { id, email } (OTP record id)
   */
  async signIn(email, password) {
    const response = await api.post('/auth/admin/login', {
      email: email.trim().toLowerCase(),
      password,
    });

    // Backend wraps payloads as { success, message, data }
    const otp = response.data?.data || {};

    const pendingUser = {
      email: otp.email,
      role: 'admin',
    };

    storageService.savePendingOtp({
      email: otp.email,
      otpId: otp.id,
      user: pendingUser,
    });

    return {
      success: true,
      user: pendingUser,
      step1Complete: true,
      otpId: otp.id,
      message: 'OTP sent. Please verify to continue.',
    };
  }

  /**
   * Step 2: Two-Factor Verification
   * POST /auth/admin/verify-otp -> { user, accessToken, refreshToken }
   */
  async verifyTwoFactor(code) {
    const { email, otpId } = storageService.getPendingOtp();

    if (!email || !otpId) {
      throw new Error('Session expired. Please sign in again.');
    }

    let fcmToken = null;
    try {
      fcmToken = await Promise.race([
        requestWebFcmToken({ prompt: false }),
        new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
    } catch {
      fcmToken = null;
    }

    const response = await api.post('/auth/admin/verify-otp', {
      email,
      otp: String(code).replace(/\D/g, ''),
      id: otpId,
      ...(fcmToken ? { fcmToken } : {}),
    });

    const session = response.data?.data || {};

    storageService.saveSession({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      user: session.user,
    });
    if (fcmToken) {
      storageService.set(STORAGE_KEYS.WEB_FCM_TOKEN, fcmToken);
    }

    return {
      success: true,
      token: session.accessToken,
      user: session.user,
      isAuthenticated: true,
    };
  }

  /**
   * Logout staff session
   */
  async logout() {
    const webFcmToken = storageService.get(STORAGE_KEYS.WEB_FCM_TOKEN, null);
    const refreshToken = storageService.get(STORAGE_KEYS.AUTH_REFRESH_TOKEN, null);

    try {
      await api.post('/admin/logout', {
        ...(refreshToken ? { refreshToken } : {}),
        ...(webFcmToken ? { fcmToken: webFcmToken } : {}),
      });
    } catch {
      // Still clear local session even if audit/logout API fails.
    }

    if (webFcmToken) {
      await notificationsService.unregisterDeviceToken(webFcmToken).catch(() => {});
      storageService.remove(STORAGE_KEYS.WEB_FCM_TOKEN);
    }
    storageService.clearAuthState();
  }

  /**
   * Read stored authentication state
   */
  getInitialState() {
    return storageService.getAuthState();
  }
}

export const authService = new AuthService();
export default authService;
