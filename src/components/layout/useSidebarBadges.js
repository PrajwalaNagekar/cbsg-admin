import { useEffect, useMemo, useState } from 'react';
import { ROUTES } from '../../utils/constants';
import {
  KYC_UPDATED_EVENT,
  kycService,
} from '../../modules/customers/services/kyc.service';

const DEFAULT_BADGES = {
  [ROUTES.PAYOUT_MANAGEMENT]: { count: '1', variant: 'warning' },
};

let cachedPendingKycCount = null;

export function useSidebarBadges(overrides = {}) {
  const [pendingKycCount, setPendingKycCount] = useState(cachedPendingKycCount);

  useEffect(() => {
    let active = true;

    const refresh = () => {
      kycService
        .getKycList({ page: 1, limit: 1 })
        .then((data) => {
          if (!active) return;
          const count = Number(data?.meta?.pending ?? 0);
          cachedPendingKycCount = count;
          setPendingKycCount(count);
        })
        .catch(() => {});
    };

    refresh();

    const handleKycUpdated = (event) => {
      const detailCount = event?.detail?.pendingCount;
      if (typeof detailCount === 'number') {
        cachedPendingKycCount = detailCount;
        setPendingKycCount(detailCount);
        return;
      }
      refresh();
    };

    window.addEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
    return () => {
      active = false;
      window.removeEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
    };
  }, []);

  return useMemo(() => {
    const badges = { ...DEFAULT_BADGES };
    if (typeof pendingKycCount === 'number' && pendingKycCount > 0) {
      badges[ROUTES.KYC_QUEUE] = {
        count: String(pendingKycCount),
        variant: 'warning',
      };
    }
    return { ...badges, ...overrides };
  }, [pendingKycCount, overrides]);
}

export default useSidebarBadges;
