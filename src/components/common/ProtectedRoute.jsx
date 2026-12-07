import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogOut } from 'lucide-react';
import useAuth from '../../modules/auth/hooks/useAuth';
import DashboardLayout from '../layout/DashboardLayout';
import Loader from './Loader';
import { ROUTES } from '../../utils/constants';
import { canAccessPath, getFirstAllowedRoute } from '../../utils/permissions';

export function ProtectedRoute({ children }) {
  const { user, isAuthenticated, step1Complete, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-100 gap-3">
        <Loader size="lg" color="amber" />
        <p className="text-sm text-ink-muted font-medium">
          Verifying security authorization...
        </p>
      </div>
    );
  }

  // If user hasn't completed step 1 (credentials), send to login
  if (!step1Complete) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // If user completed step 1 but has not completed step 2 (2FA), send to two-factor
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.TWO_FACTOR} state={{ from: location }} replace />;
  }

  if (!canAccessPath(user, location.pathname)) {
    const firstAllowed = getFirstAllowedRoute(user);

    if (location.pathname === ROUTES.DASHBOARD && firstAllowed) {
      return <Navigate to={firstAllowed} replace />;
    }

    return (
      <DashboardLayout pageTitle="Access Restricted">
        <div className="max-w-md mx-auto mt-14 bg-white rounded-3xl border border-[#e8d9bd] p-7 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#fef4e6] border border-[#f6dfb8] text-[#9e6212] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#2c1b15]">
              {firstAllowed ? 'Access Restricted' : 'No Page Access Assigned'}
            </h2>
            <p className="text-xs text-[#7a6e67] mt-1.5 leading-relaxed">
              {firstAllowed
                ? 'You do not have permission to view this page. Ask a Super Admin to enable access for your account.'
                : 'No admin pages have been assigned to your account yet. Contact your Super Admin to grant page permissions.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            {firstAllowed && (
              <button
                type="button"
                onClick={() => navigate(firstAllowed, { replace: true })}
                className="px-4 py-2 rounded-xl bg-[#2c1b15] hover:bg-[#432b22] text-white text-xs font-semibold cursor-pointer"
              >
                Go to Allowed Page
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate(ROUTES.LOGIN, { replace: true });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#e8e2d5] bg-[#faf8f4] hover:bg-[#f2ece0] text-xs font-semibold text-[#2c1b15] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return children;
}

export default ProtectedRoute;
