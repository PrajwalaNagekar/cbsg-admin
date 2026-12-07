import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getMessaging,
  getToken,
  isSupported as isMessagingSupported,
  onMessage,
} from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const hasConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId
);

const app = hasConfig
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

let analyticsPromise = null;
const initAnalytics = () => {
  if (!app || typeof window === 'undefined') return Promise.resolve(null);
  if (!analyticsPromise) {
    analyticsPromise = isAnalyticsSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null);
  }
  return analyticsPromise;
};

initAnalytics();

let messagingPromise = null;
const getWebMessaging = () => {
  if (!app || typeof window === 'undefined') return Promise.resolve(null);
  if (!messagingPromise) {
    messagingPromise = isMessagingSupported()
      .then((supported) => (supported ? getMessaging(app) : null))
      .catch(() => null);
  }
  return messagingPromise;
};

const getServiceWorkerRegistration = async () => {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !hasConfig) {
    return null;
  }
  const params = new URLSearchParams(
    Object.entries(firebaseConfig).filter(([, value]) => Boolean(value))
  );
  return navigator.serviceWorker.register(`/firebase-messaging-sw.js?${params.toString()}`);
};

const requestWebFcmToken = async ({ prompt = true } = {}) => {
  if (!app || typeof window === 'undefined' || !('Notification' in window)) {
    return null;
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    console.warn('VITE_FIREBASE_VAPID_KEY is missing; web push disabled.');
    return null;
  }

  let permission = Notification.permission;
  if (permission === 'default' && prompt) {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') {
    return null;
  }

  const [messaging, registration] = await Promise.all([
    getWebMessaging(),
    getServiceWorkerRegistration(),
  ]);

  if (!messaging || !registration) {
    return null;
  }

  return getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
};

const subscribeForegroundMessages = async (handler) => {
  const messaging = await getWebMessaging();
  if (!messaging || typeof handler !== 'function') {
    return () => {};
  }
  return onMessage(messaging, handler);
};

export {
  app,
  firebaseConfig,
  getWebMessaging,
  initAnalytics,
  requestWebFcmToken,
  subscribeForegroundMessages,
};
