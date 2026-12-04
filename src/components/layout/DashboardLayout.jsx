import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Eye } from 'lucide-react';
import useAuth from '../../modules/auth/hooks/useAuth';
import { canAccessPath, canEditPath, isSubAdmin } from '../../utils/permissions';
import Sidebar from './Sidebar';
import Header from './Header';

export function DashboardLayout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isViewOnly =
    isSubAdmin(user) &&
    canAccessPath(user, location.pathname) &&
    !canEditPath(user, location.pathname);

  return (
    <div className="min-h-screen bg-[#f6f4ed] flex font-sans antialiased text-[#2c1b15]">
      {/* Sidebar Navigation */}
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'lg:pl-24' : 'lg:pl-64'
        }`}
      >
        <Header
          setMobileOpen={setMobileOpen}
          toggleSidebarCollapse={() => setCollapsed(!collapsed)}
          collapsed={collapsed}
        />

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
