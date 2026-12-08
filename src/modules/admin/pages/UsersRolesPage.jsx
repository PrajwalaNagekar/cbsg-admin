import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit2,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import DataTable from '../../../components/common/DataTable';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { notify } from '../../../utils/notify';
import { usersService } from '../services/users.service';
import CreateUserModal from '../components/CreateUserModal';
import EditUserModal from '../components/EditUserModal';
import TablePagination from '../../../components/common/TablePagination';
import { DEFAULT_PAGE_SIZE } from '../../../utils/pagination';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'Disabled', label: 'Disabled' },
];

export function UsersRolesPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [cachedPendingDelete, setCachedPendingDelete] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (pendingDelete) setCachedPendingDelete(pendingDelete);
  }, [pendingDelete]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  const loadUsers = useCallback(async (overrides = {}) => {
    const nextPage = overrides.page ?? page;
    const nextSearch = overrides.search ?? debouncedSearch;
    const nextStatus = overrides.status ?? statusFilter;
    try {
      setLoading(true);
      setError('');
      const data = await usersService.getUsers({
        page: nextPage,
        limit: pageSize,
        search: nextSearch || undefined,
        status: nextStatus,
      });
      setUsers(data.users);
      setPagination(
        data.pagination || { page: 1, limit: pageSize, total: 0, totalPages: 0 }
      );
    } catch (err) {
      setError(err.message || 'Failed to load staff users.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, statusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    usersService
      .getUsers(
        {
          page,
          limit: pageSize,
          search: debouncedSearch || undefined,
          status: statusFilter,
        },
        controller.signal
      )
      .then((data) => {
        if (controller.signal.aborted) return;
        setUsers(data.users);
        setPagination(
          data.pagination || { page: 1, limit: pageSize, total: 0, totalPages: 0 }
        );
        setError('');
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load staff users.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [page, pageSize, debouncedSearch, statusFilter]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
  };

  const handleAddUser = async (payload) => {
    const created = await usersService.createUser(payload);
    notify.success(`Created ${created.name}.`);
    setPage(1);
    await loadUsers({ page: 1 });
    return created;
  };

  const handleUpdateUser = async (id, updates) => {
    const updated = await usersService.updateUser(id, updates);
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    notify.success(`Updated ${updated.name}.`);
    return updated;
  };

  const handleToggleStatus = async (id) => {
    try {
      setTogglingId(id);
      const updated = await usersService.toggleStatus(id);
      // Status filter may drop the row from the current page
      if (statusFilter !== 'All' && updated.status !== statusFilter) {
        await loadUsers();
      } else {
        setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      }
      notify.success(
        `${updated.name} ${updated.status === 'Active' ? 'enabled' : 'disabled'}.`
      );
    } catch (err) {
      notify.error(err.message || 'Failed to update status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      await usersService.deleteUser(pendingDelete.id);
      notify.success(`Deleted ${pendingDelete.name}.`);
      setPendingDelete(null);
      await loadUsers();
    } catch (err) {
      notify.error(err.message || 'Failed to delete staff user.');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'user',
      header: 'Staff User',
      headerClassName: 'pr-4',
      cellClassName: 'pr-4',
      render: (user) => (
        <div className="flex items-center gap-3">
          {user.photo ? (
            <img
              src={user.photo}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-[#e8e2d5]"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#2c1b15] text-[#cca04b] text-xs font-bold flex items-center justify-center shrink-0">
              {(user.name || 'S').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-bold text-[#2c1b15] leading-tight">{user.name}</p>
            <p className="text-[11px] text-[#8f8278] font-mono mt-0.5">
              {user.email}
              {user.phone ? ` · ${user.phone}` : ''}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cellClassName: 'font-medium text-[#2c1b15]',
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            user.status === 'Active'
              ? 'bg-[#e7f7ed] text-[#0d7a3e]'
              : 'bg-stone-100 text-stone-600'
          }`}
        >
          {user.status}
        </span>
      ),
    },
    {
      key: 'pageAccess',
      header: 'Page Access',
      render: (user) => (
        <button
          type="button"
          onClick={() => setEditingUser(user)}
          title="Edit View & Edit page access"
          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#faf8f4] hover:bg-[#f4ecd8] border border-[#e8e2d5] hover:border-[#c88a29] text-[#61554d] hover:text-[#2c1b15] font-mono text-[11px] font-medium transition-colors cursor-pointer"
        >
          {user.pageAccess}
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'pl-4 text-right',
      cellClassName: 'pl-4 text-right',
      align: 'right',
      render: (user) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditingUser(user)}
            title="Edit user"
            aria-label={`Edit ${user.name}`}
            className="p-1.5 bg-white hover:bg-[#faf7f2] border border-[#e8e2d5] text-[#61554d] hover:text-[#2c1b15] rounded-lg transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={togglingId === user.id}
            onClick={() => handleToggleStatus(user.id)}
            title={user.status === 'Active' ? 'Disable user' : 'Enable user'}
            aria-label={`${user.status === 'Active' ? 'Disable' : 'Enable'} ${user.name}`}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
              user.status === 'Active'
                ? 'bg-white hover:bg-stone-50 border-[#e8e2d5] text-[#61554d] hover:text-[#2c1b15]'
                : 'bg-[#e7f7ed] hover:bg-[#d5f0de] border-[#c7ebd5] text-[#0d7a3e]'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
          {user.status === 'Disabled' && (
            <button
              type="button"
              onClick={() => setPendingDelete(user)}
              title="Delete user"
              aria-label={`Delete ${user.name}`}
              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="User management & permissions">
      <PageHeader
        crumbs={['Home', 'Administration', 'Users & Roles']}
        title="User management & permissions"
        subtitle="Role-based access control, credentials, and staff directory"
        onRefresh={loadUsers}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search name, email, or role"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search staff users"
                className="w-full pl-9 pr-8 py-2 bg-white/10 border border-white/20 rounded-full text-xs text-white placeholder:text-white/50 outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <CustomSelect
              variant="header"
              value={statusFilter}
              onChange={handleStatusChange}
              ariaLabel="Filter by status"
              options={STATUS_OPTIONS}
              className="min-w-[132px]"
            />

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create user</span>
            </button>
          </>
        }
        className="mb-5"
      />
      <div className="space-y-4">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
            <button type="button" className="ml-2 underline cursor-pointer" onClick={loadUsers}>
              Retry
            </button>
          </div>
        )}

        {/* Staff Directory Table */}
        <div>
          <h2 className="text-sm font-bold text-[#2c1b15] mb-3">Staff directory</h2>
          <DataTable
            columns={columns}
            data={users}
            loading={loading}
            loadingMessage="Loading staff users..."
            emptyMessage="No staff users found matching your criteria."
          />
        </div>

        {!loading && (
          <TablePagination
            page={page}
            totalPages={pagination.totalPages || 1}
            total={pagination.total}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
            label="staff users"
          />
        )}
      </div>

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onAddUser={handleAddUser}
      />

      {/* Edit User Modal */}
      <EditUserModal
        key={editingUser?.id || 'edit-user'}
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        user={editingUser}
        onUpdateUser={handleUpdateUser}
      />

      {/* Delete User Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete staff user"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="px-3 py-1.5 rounded-xl border border-[#e8e2d5] text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteUser}
              className="px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        }
      >
        {(pendingDelete || cachedPendingDelete) && (
          <p className="text-xs text-[#7a6e67]">
            Delete{' '}
            <span className="font-semibold text-[#2c1b15]">
              {(pendingDelete || cachedPendingDelete).name}
            </span>
            ? This permanently removes the disabled staff account.
          </p>
        )}
      </ConfirmDialog>
    </DashboardLayout>
  );
}

export default UsersRolesPage;
