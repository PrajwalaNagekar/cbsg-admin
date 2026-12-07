import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AuthContext } from './AuthContextInstance';
import authService from '../modules/auth/services/auth.service';
import { api } from '../services/api';
import storageService from '../services/storage.service';
import { STORAGE_KEYS } from '../utils/constants';

export { AuthContext };

export function AuthProvider({ children }) {
  // Initialize state lazily from storage without cascading effect renders
  const [authState, setAuthState] = useState(() => {
    try {
      const saved = authService.getInitialState();
      return {
        user: saved.user || null,
        token: saved.token || null,
        step1Complete: Boolean(saved.step1Complete),
        isAuthenticated: Boolean(saved.isAuthenticated),
      };
    } catch {
      return {
        user: null,
        token: null,
        step1Complete: false,
        isAuthenticated: false,
      };
    }
  });

  // True during initial hydration so ProtectedRoute shows the loader on refresh
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const lastProfileSyncRef = useRef(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) setLoading(false);
    }, 600);

    if (!authState.isAuthenticated || !authState.token) {
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }

    const syncProfile = (force = false) => {
      const now = Date.now();
      if (!force && now - lastProfileSyncRef.current < 3000) return;
      lastProfileSyncRef.current = now;

      api
        .get('/admin/profile')
        .then((res) => {
          if (!active) return;
          const profile = res.data?.data;
          if (profile) {
            setAuthState((prev) => {
              const nextUser = { ...(prev.user || {}), ...profile };
              storageService.set(STORAGE_KEYS.AUTH_USER, nextUser);
              return { ...prev, user: nextUser };
            });
          }
        })
        .catch(() => {});
    };

    syncProfile(true);

    const handleFocus = () => syncProfile(false);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncProfile(false);
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [authState.isAuthenticated, authState.token]);

  /**
   * Step 1: Sign in with credentials
   */
  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const response = await authService.signIn(email, password);
      setAuthState({
        user: response.user,
        token: null,
        step1Complete: true,
        isAuthenticated: false,
      });
      return response;
    } catch (error) {
      const msg = error.message || 'Authentication failed. Please verify credentials.';
      setAuthError(msg);
      throw error;
    }
  }, []);

  /**
   * Step 2: Verify 2FA OTP
   */
  const verifyTwoFactor = useCallback(async (code) => {
    setAuthError(null);
    try {
      const response = await authService.verifyTwoFactor(code, authState.user);
      setAuthState((prev) => ({
        ...prev,
        user: response.user || prev.user,
        token: response.token,
        isAuthenticated: true,
      }));
      return response;
    } catch (error) {
      const msg = error.message || 'Verification failed. Please check your code.';
      setAuthError(msg);
      throw error;
    }
  }, [authState.user]);

  /**
   * Reset back to Step 1
   */
  const resetToStep1 = useCallback(() => {
    authService.logout();
    setAuthState({
      user: null,
      token: null,
      step1Complete: false,
      isAuthenticated: false,
    });
    setAuthError(null);
  }, []);

  const updateUser = useCallback((user) => {
    setAuthState((prev) => {
      const nextUser = { ...(prev.user || {}), ...user };
      storageService.set(STORAGE_KEYS.AUTH_USER, nextUser);
      return { ...prev, user: nextUser };
    });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setAuthState({
      user: null,
      token: null,
      step1Complete: false,
      isAuthenticated: false,
    });
    setAuthError(null);
  }, []);

  const value = {
    user: authState.user,
    token: authState.token,
    step1Complete: authState.step1Complete,
    isAuthenticated: authState.isAuthenticated,
    loading,
    authError,
    login,
    verifyTwoFactor,
    resetToStep1,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
