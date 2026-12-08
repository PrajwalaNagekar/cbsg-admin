import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Eye, Menu } from 'lucide-react';
import useAuth from '../../modules/auth/hooks/useAuth';
import { canAccessPath, canEditPath, isSubAdmin } from '../../utils/permissions';
import Sidebar from './Sidebar';

const SIDEBAR_COLLAPSED_KEY = 'cbsg_admin_sidebar_collapsed';

const readCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
};

export function DashboardLayout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  const toggleCollapse = useCallback(() => {
    setCollapsed((v) => !v);
  }, []);

  const isViewOnly =
    isSubAdmin(user) &&
    canAccessPath(user, location.pathname) &&
    !canEditPath(user, location.pathname);

  return (
    <div className="min-h-screen bg-[#f0eeea] flex font-sans antialiased text-[#2c1b15]">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />

      <div
        className={`sidebar-main-shift flex-1 flex flex-col min-w-0 ${
          collapsed ? 'lg:pl-[96px]' : 'lg:pl-[284px]'
        }`}
      >
        <div className="lg:hidden sticky top-0 z-30 px-4 pt-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 border border-black/[0.05] shadow-sm text-[#1f1a16] text-sm font-semibold cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
            Menu
          </button>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1500px] w-full mx-auto">
          {isViewOnly && (
            <div className="mb-4 px-3.5 py-2 rounded-xl border border-[#f0dfc0] bg-[#fdf8ed] text-[11px] font-medium text-[#8a6d3b] flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-[#9e6212] shrink-0" />
              <span>View-only mode — You do not have edit permissions on this page.</span>
            </div>
          )}
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
