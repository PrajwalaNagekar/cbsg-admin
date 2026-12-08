import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { ROUTES } from '../../utils/constants';

// Maps breadcrumb labels to their parent routes
const CRUMB_ROUTES = {
  Home: ROUTES.DASHBOARD,
  Customers: ROUTES.CUSTOMER_RECORDS,
  'Customer Records': ROUTES.CUSTOMER_RECORDS,
  'KYC Queue': ROUTES.KYC_QUEUE,
  Savings: ROUTES.SCHEME_MASTER,
  'Scheme Master': ROUTES.SCHEME_MASTER,
  'Deposit Accounts': ROUTES.DEPOSIT_ACCOUNTS,
  Collections: ROUTES.DAYBOOK,
  Daybook: ROUTES.DAYBOOK,
  'Team & Incentives': ROUTES.TEAM_STRUCTURE,
  'Team Structure': ROUTES.TEAM_STRUCTURE,
  Targets: ROUTES.TARGETS,
  'Incentive Ledger': ROUTES.INCENTIVE_LEDGER,
  'Payout Management': ROUTES.PAYOUT_MANAGEMENT,
  Reports: ROUTES.REPORTS,
  'Reports & Analytics': ROUTES.REPORTS,
  'Transaction Logs': ROUTES.TRANSACTION_LOGS,
  Administration: ROUTES.BRANCHES,
  Branches: ROUTES.BRANCHES,
  'Users & Roles': ROUTES.USERS_ROLES,
  'Audit Log': ROUTES.AUDIT_LOG,
  Profile: ROUTES.PROFILE,
  Settings: ROUTES.SETTINGS,
};

/**
 * Full-width gradient page header — breadcrumb trail + title + subtitle
 * + optional action buttons, using the CBSG black→gold ramp.
 *
 * @param {string[]} crumbs - breadcrumb trail; last item is current page
 * @param {string} title
 * @param {string} subtitle
 * @param {React.ReactNode} leading - optional content rendered left of the breadcrumb (e.g. back button)
 * @param {React.ReactNode} actions - buttons rendered below subtitle
 * @param {() => void|Promise<void>} onRefresh - optional refresh handler; renders a refresh button beside the breadcrumb
 * @param {string} className
 */
export function PageHeader({ crumbs = [], title, subtitle, leading, actions, onRefresh, className = '' }) {
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-linear-to-r from-[#2c1b15] via-[#3d2a22] to-[#c88a29] px-5 py-5 sm:px-7 shadow-md',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#c88a29]/20 blur-2xl"
      />
      <div className="relative">
        {(crumbs.length > 0 || leading || onRefresh) && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
            {leading}
            {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs font-semibold">
              {crumbs.map((crumb, i) => {
                const isLast = i === crumbs.length - 1;
                return (
                  <React.Fragment key={crumb}>
                    {i > 0 && (
                      <li aria-hidden="true" className="text-white/40">/</li>
                    )}
                    <li
                      aria-current={isLast ? 'page' : undefined}
                      className={isLast ? 'text-[#f3e6d4]' : ''}
                    >
                      {(() => {
                        const target = !isLast ? CRUMB_ROUTES[crumb] : undefined;
                        if (target) {
                          return (
                            <button
                              type="button"
                              onClick={() => navigate(target)}
                              className="text-white/70 hover:text-white transition-colors cursor-pointer"
                            >
                              {crumb}
                            </button>
                          );
                        }
                        return (
                          <span
                            className={cn(
                              isLast
                                ? 'cursor-default'
                                : 'text-white/70'
                            )}
                          >
                            {crumb}
                          </span>
                        );
                      })()}
                    </li>
                  </React.Fragment>
                );
              })}
            </ol>
          </nav>
            )}
            </div>
            {onRefresh && (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh"
                aria-label="Refresh page data"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 hover:text-white transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={cn('w-3.5 h-3.5', refreshing && 'animate-spin')} />
              </button>
            )}
          </div>
        )}

        {title && (
          <h2 className={cn('text-xl sm:text-2xl font-bold tracking-tight text-white', crumbs.length > 0 && 'mt-3')}>
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="mt-1 text-xs text-[#e8d5c4]">{subtitle}</p>
        )}
        {actions && <div className="mt-4 flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}

export default PageHeader;
