import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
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

const PAGE_SIZE = 10;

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
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [cachedPendingDelete, setCachedPendingDelete] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (pendingDelete) setCachedPendingDelete(pendingDelete);
  }, [pendingDelete]);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await usersService.getUsers();
      setUsers(data);
    } catch (err) {
      setError(err.message || 'Failed to load staff users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    usersService
      .getUsers({}, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setUsers(data);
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
  }, []);

  // Filtered users
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !q ||
        (user.name || '').toLowerCase().includes(q) ||
        (user.email || '').toLowerCase().includes(q) ||
        (user.phone || '').toLowerCase().includes(q) ||
        (user.role || '').toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All'
          ? true
          : (user.status || '').toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [users, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredUsers.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredUsers.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleAddUser = async (payload) => {
    const created = await usersService.createUser(payload);
    setUsers((prev) => [created, ...prev]);
    notify.success(`Created ${created.name}.`);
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
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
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
      setUsers((prev) => prev.filter((u) => u.id !== pendingDelete.id));
      notify.success(`Deleted ${pendingDelete.name}.`);
      setPendingDelete(null);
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
            data={paginatedUsers}
            loading={loading}
            loadingMessage="Loading staff users..."
            emptyMessage="No staff users found matching your criteria."
          />
        </div>

        {/* Pagination */}
        {!loading && filteredUsers.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
            <p className="text-[11px] font-medium text-[#8a6d3b]">
              Showing{' '}
              <span className="font-bold text-[#2c1b15]">
                {rangeStart}–{rangeEnd}
              </span>{' '}
              of <span className="font-bold text-[#2c1b15]">{filteredUsers.length}</span> staff
              users
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Previous page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                .reduce((acc, n, idx, arr) => {
                  if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
                  acc.push(n);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '…' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-[11px] font-semibold text-[#8a6d3b]"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === safePage ? 'page' : undefined}
                      className={`h-8 min-w-8 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        item === safePage
                          ? 'bg-[#2c1b15] text-white shadow-xs'
                          : 'border border-[#e0cba4] bg-white/70 text-[#5e4a2a] hover:bg-white'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Next page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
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
