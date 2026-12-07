import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SignInPage from '../modules/auth/pages/SignInPage';
import TwoFactorPage from '../modules/auth/pages/TwoFactorPage';
import DashboardPage from '../modules/dashboard/pages/DashboardPage';
import CollectionTrendsPage from '../modules/dashboard/pages/CollectionTrendsPage';
import CustomerRecordsPage from '../modules/customers/pages/CustomerRecordsPage';
import Customer360Page from '../modules/customers/pages/Customer360Page';
import KycQueuePage from '../modules/customers/pages/KycQueuePage';
import KycReviewPage from '../modules/customers/pages/KycReviewPage';
import SchemeMasterPage from '../modules/savings/pages/SchemeMasterPage';
import DepositAccountsPage from '../modules/savings/pages/DepositAccountsPage';
import DaybookPage from '../modules/collections/pages/DaybookPage';
import TeamStructurePage from '../modules/team/pages/TeamStructurePage';
import TargetsPage from '../modules/team/pages/TargetsPage';
import IncentiveLedgerPage from '../modules/team/pages/IncentiveLedgerPage';
import PayoutManagementPage from '../modules/team/pages/PayoutManagementPage';
import ReportsPage from '../modules/reports/pages/ReportsPage';
import TransactionLogsPage from '../modules/reports/pages/TransactionLogsPage';
import BranchesPage from '../modules/admin/pages/BranchesPage';
import UsersRolesPage from '../modules/admin/pages/UsersRolesPage';
import AuditLogPage from '../modules/admin/pages/AuditLogPage';
import ProfilePage from '../modules/dashboard/pages/ProfilePage';
import SettingsPage from '../modules/dashboard/pages/SettingsPage';
import NotificationsPage from '../modules/notifications/pages/NotificationsPage';
import DevPage from '../modules/dev/pages/DevPage';
import PrivacyPolicyPage from '../modules/legal/pages/PrivacyPolicyPage';
import TermsConditionsPage from '../modules/legal/pages/TermsConditionsPage';
import DeleteAccountPage from '../modules/legal/pages/DeleteAccountPage';
import ProtectedRoute from '../components/common/ProtectedRoute';
import NotFoundPage from '../components/common/NotFoundPage';
import useAuth from '../modules/auth/hooks/useAuth';
import { ROUTES } from '../utils/constants';
import { getFirstAllowedRoute } from '../utils/permissions';

export function AppRoutes() {
  const { user, isAuthenticated, step1Complete } = useAuth();
  const defaultRoute = getFirstAllowedRoute(user) || ROUTES.DASHBOARD;

  return (
    <Routes>
      {/* Root redirect */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={defaultRoute} replace />
          ) : step1Complete ? (
            <Navigate to={ROUTES.TWO_FACTOR} replace />
          ) : (
            <Navigate to={ROUTES.LOGIN} replace />
          )
        }
      />

      {/* Authentication Step 1 */}
      <Route path={ROUTES.LOGIN} element={<SignInPage />} />

      {/* Authentication Step 2: Two-Factor Verification */}
      <Route path={ROUTES.TWO_FACTOR} element={<TwoFactorPage />} />

      {/* Public Legal & Compliance Pages (No authentication required) */}
      <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicyPage />} />
      <Route path={ROUTES.TERMS_AND_CONDITIONS} element={<TermsConditionsPage />} />
      <Route path={ROUTES.DELETE_ACCOUNT} element={<DeleteAccountPage />} />
      <Route path="/privacy" element={<Navigate to={ROUTES.PRIVACY_POLICY} replace />} />
      <Route path="/terms" element={<Navigate to={ROUTES.TERMS_AND_CONDITIONS} replace />} />
      <Route path="/account-deletion" element={<Navigate to={ROUTES.DELETE_ACCOUNT} replace />} />

      {/* Protected Staff Dashboard */}
      <Route
        path={ROUTES.DASHBOARD}
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Full-Page Collection Trends */}
      <Route
        path={ROUTES.COLLECTION_TRENDS}
        element={
          <ProtectedRoute>
            <CollectionTrendsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Customer Records */}
      <Route
        path={ROUTES.CUSTOMERS}
        element={
          <ProtectedRoute>
            <CustomerRecordsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={ROUTES.CUSTOMER_RECORDS}
        element={
          <ProtectedRoute>
            <CustomerRecordsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Customer 360 Profile */}
      <Route
        path={ROUTES.CUSTOMER_360}
        element={
          <ProtectedRoute>
            <Customer360Page />
          </ProtectedRoute>
        }
      />

      <Route
        path={`${ROUTES.CUSTOMER_360}/:id`}
        element={
          <ProtectedRoute>
            <Customer360Page />
          </ProtectedRoute>
        }
      />

      {/* Protected KYC Approval Queue */}
      <Route
        path={ROUTES.KYC_QUEUE}
        element={
          <ProtectedRoute>
            <KycQueuePage />
          </ProtectedRoute>
        }
      />

      {/* Protected KYC Review Page */}
      <Route
        path={ROUTES.KYC_REVIEW}
        element={
          <ProtectedRoute>
            <KycReviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={`${ROUTES.KYC_REVIEW}/:customerId`}
        element={
          <ProtectedRoute>
            <KycReviewPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Savings Scheme Master */}
      <Route
        path={ROUTES.SCHEME_MASTER}
        element={
          <ProtectedRoute>
            <SchemeMasterPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Deposit Accounts */}
      <Route
        path={ROUTES.DEPOSIT_ACCOUNTS}
        element={
          <ProtectedRoute>
            <DepositAccountsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Collections Daybook */}
      <Route
        path={ROUTES.DAYBOOK}
        element={
          <ProtectedRoute>
            <DaybookPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Team Structure */}
      <Route
        path={ROUTES.TEAM_STRUCTURE}
        element={
          <ProtectedRoute>
            <TeamStructurePage />
          </ProtectedRoute>
        }
      />

      {/* Protected Targets */}
      <Route
        path={ROUTES.TARGETS}
        element={
          <ProtectedRoute>
            <TargetsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Incentive Ledger */}
      <Route
        path={ROUTES.INCENTIVE_LEDGER}
        element={
          <ProtectedRoute>
            <IncentiveLedgerPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Payout Management */}
      <Route
        path={ROUTES.PAYOUT_MANAGEMENT}
        element={
          <ProtectedRoute>
            <PayoutManagementPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Reports & Analytics */}
      <Route
        path={ROUTES.REPORTS}
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path={ROUTES.REPORTS_ANALYTICS}
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Transaction Logs */}
      <Route
        path={ROUTES.TRANSACTION_LOGS}
        element={
          <ProtectedRoute>
            <TransactionLogsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Branches */}
      <Route
        path={ROUTES.BRANCHES}
        element={
          <ProtectedRoute>
            <BranchesPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Users & Roles */}
      <Route
        path={ROUTES.USERS_ROLES}
        element={
          <ProtectedRoute>
            <UsersRolesPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Audit Log */}
      <Route
        path={ROUTES.AUDIT_LOG}
        element={
          <ProtectedRoute>
            <AuditLogPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Profile */}
      <Route
        path={ROUTES.PROFILE}
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Protected Notifications */}
      <Route
        path={ROUTES.NOTIFICATIONS}
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Settings */}
      <Route
        path={ROUTES.SETTINGS}
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Protected Developer Tools */}
      <Route
        path={ROUTES.DEV}
        element={
          <ProtectedRoute>
            <DevPage />
          </ProtectedRoute>
        }
      />

      {/* 404 Not Found */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
