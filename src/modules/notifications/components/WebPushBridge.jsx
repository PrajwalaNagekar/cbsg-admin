import { useEffect } from 'react';
import useAuth from '../../auth/hooks/useAuth';
import {
  requestWebFcmToken,
  subscribeForegroundMessages,
} from '../../../config/firebase';
import {
  notificationsService,
  notifyBadgeSync,
} from '../services/notifications.service';
import storageService from '../../../services/storage.service';
import { STORAGE_KEYS } from '../../../utils/constants';
import { notify } from '../../../utils/notify';

export function WebPushBridge() {
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    let active = true;
    let unsubscribe = () => {};

    requestWebFcmToken({ prompt: true })
      .then((fcmToken) => {
        if (!active || !fcmToken) return null;
        storageService.set(STORAGE_KEYS.WEB_FCM_TOKEN, fcmToken);
        return notificationsService.registerDeviceToken(fcmToken);
      })
      .catch(() => {});

    subscribeForegroundMessages((payload) => {
      if (!active) return;
      const title =
        payload?.notification?.title || payload?.data?.title || 'Notification';
      const body = payload?.notification?.body || payload?.data?.body || '';
      notify.info(body ? `${title}: ${body}` : title);
      notifyBadgeSync();
    })
      .then((unsub) => {
        if (active) {
          unsubscribe = unsub;
        } else {
          unsub();
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isAuthenticated, token]);

  return null;
}

export default WebPushBridge;

