import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Eye, Trash2, ChevronLeft, ChevronRight, Power } from 'lucide-react';
import { notify } from '../../../utils/notify';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import DataTable from '../../../components/common/DataTable';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { customerService } from '../services/customer.service';
import { ROUTES } from '../../../utils/constants';

const formatINR = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const kycClass = (kyc) => {
  if (kyc === 'verified') return 'bg-[#e7f7ed] text-[#0f7642]';
  if (kyc === 'rejected') return 'bg-[#fee2e2] text-[#b91c1c]';
  return 'bg-[#fef1db] text-[#b46500]';
};

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: 'All', label: 'All status' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export function CustomerRecordsPage() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [meta, setMeta] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('All branches');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [togglingId, setTogglingId] = useState(null);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [cachedPendingDelete, setCachedPendingDelete] = useState(null);

  useEffect(() => {
    if (pendingDelete) setCachedPendingDelete(pendingDelete);
  }, [pendingDelete]);

  const deleteTarget = pendingDelete || cachedPendingDelete;

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await customerService.getCustomers({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        branch: selectedBranch !== 'All branches' ? selectedBranch : undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
      });
      setCustomers(data.customers || []);
      setPagination(
        data.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 }
      );
      setMeta(data.meta || { total: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedBranch, selectedStatus]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Debounce search input before hitting the API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Any filter change returns to page 1
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedBranch, selectedStatus]);

  const branches = useMemo(() => {
    return [...new Set(customers.map((customer) => customer.branch).filter(Boolean))];
  }, [customers]);

  // Pagination meta comes from the API
  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = Math.min(page, totalPages);
  const rangeStart = pagination.total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, pagination.total);

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      headerClassName: 'pl-5',
      render: (customer) => (
        <div className="flex items-center gap-3">
          {customer.photo ? (
            <img
              src={customer.photo}
              alt=""
              className="w-8 h-8 rounded-full object-cover border border-[#e0d9cb]"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#2c1b15] text-[#cca04b] text-[11px] font-bold flex items-center justify-center">
              {(customer.name || 'C').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-[#2c1b15] truncate">{customer.name}</p>
            <p className="text-[10px] text-[#8c8076] truncate">
              {customer.email || '—'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Mobile',
      render: (customer) => (
        <span className="font-mono text-[#5e5148]">{customer.phone}</span>
      ),
    },
    {
      key: 'branch',
      header: 'Branch',
      render: (customer) => <span className="text-[#5e5148]">{customer.branch || '—'}</span>,
    },
    {
      key: 'executive',
      header: 'Executive',
      render: (customer) => <span className="text-[#5e5148]">{customer.executive || '—'}</span>,
    },
    {
      key: 'totalSaving',
      header: 'Balance',
      render: (customer) => (
        <span className="font-bold font-mono text-[#2c1b15]">
          {formatINR(customer.totalSaving)}
        </span>
      ),
    },
    {
      key: 'kyc',
      header: 'KYC',
      render: (customer) => {
        const badgeClass = `inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${kycClass(customer.kyc)}`;
        if (!customer.hasKyc) {
          return (
            <span className={badgeClass} title="KYC not available yet">
              {customer.kyc || 'pending'}
            </span>
          );
        }

        return (
          <button
            type="button"
            onClick={() =>
              navigate(`${ROUTES.KYC_REVIEW}/${customer.id}`, {
                state: {
                  record: {
                    customerId: customer.id,
                    name: customer.name,
                    phone: customer.phone,
                    email: customer.email,
                    kycStatus: customer.kyc,
                  },
                },
              })
            }
            className={`${badgeClass} cursor-pointer hover:ring-2 hover:ring-obsidian/20 transition`}
            title="Open KYC review"
          >
            {customer.kyc || 'pending'}
          </button>
        );
      },
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (customer) => {
        const active = customer.isActive !== false;
        return (
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
              active
                ? 'bg-[#e7f7ed] text-[#0f7642]'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {active ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      key: 'joiningDate',
      header: 'Joined',
      render: (customer) => (
        <span className="text-[#5e5148] whitespace-nowrap">{formatDate(customer.joiningDate)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      headerClassName: 'pr-5',
      cellClassName: 'pr-5 whitespace-nowrap',
      render: (customer) => {
        const active = customer.isActive !== false;
        const isToggling = togglingId === customer.id;
        return (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              title="View"
              onClick={() => navigate(`${ROUTES.CUSTOMER_360}/${customer.id}`)}
              className="p-1.5 text-stone-400 hover:text-[#2c1b15] hover:bg-[#f6f2e9] rounded-lg transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={isToggling}
              title={active ? 'Deactivate customer' : 'Activate customer'}
              aria-label={active ? `Deactivate ${customer.name}` : `Activate ${customer.name}`}
              onClick={() => handleToggleStatus(customer)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                active
                  ? 'text-[#0f7642] hover:bg-[#e7f7ed]'
                  : 'text-stone-400 hover:text-[#0f7642] hover:bg-[#e7f7ed]'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Delete"
              onClick={() => setPendingDelete(customer)}
              className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  const handleToggleStatus = async (customer) => {
    const nextActive = customer.isActive === false;
    try {
      setTogglingId(customer.id);
      const updated = await customerService.setCustomerStatus(customer.id, nextActive);
      if (selectedStatus !== 'All') {
        await fetchCustomers();
      } else {
        setCustomers((current) =>
          current.map((item) =>
            item.id === customer.id
              ? { ...item, ...(updated || {}), isActive: nextActive }
              : item
          )
        );
      }
      notify.success(
        nextActive
          ? `${customer.name} marked as Active.`
          : `${customer.name} marked as Inactive.`
      );
    } catch (err) {
      notify.error(err.message || 'Failed to update customer status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;

    try {
      await customerService.deleteCustomer(pendingDelete.id);
      setCustomers((current) =>
        current.filter((customer) => customer.id !== pendingDelete.id)
      );
      notify.success('Customer deleted.');
      setPendingDelete(null);
    } catch (err) {
      notify.error(err.message || 'Failed to delete customer.');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Customers', 'Customer Records']}
        title="Customer records"
        subtitle={`${meta.total} ${meta.total === 1 ? 'customer' : 'customers'}`}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search name, mobile, email, executive"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full bg-white/10 text-white placeholder:text-white/50 text-xs rounded-full border border-white/20 pl-9 pr-8 py-2 outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <CustomSelect
              variant="header"
              value={selectedBranch}
              onChange={setSelectedBranch}
              ariaLabel="Filter by branch"
              options={['All branches', ...branches]}
              className="min-w-[148px]"
            />
            <CustomSelect
              variant="header"
              value={selectedStatus}
              onChange={setSelectedStatus}
              ariaLabel="Filter by status"
              options={STATUS_OPTIONS}
              className="min-w-[128px]"
            />
          </>
        }
        className="mb-5"
      />

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
          <button type="button" className="ml-2 underline" onClick={fetchCustomers}>
            Retry
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={customers}
        loading={loading}
        loadingMessage="Loading customers..."
        emptyMessage="No customers found."
      />

      {/* Pagination */}
      {!loading && pagination.total > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
          <p className="text-[11px] font-medium text-[#8a6d3b]">
            Showing <span className="font-bold text-[#2c1b15]">{rangeStart}–{rangeEnd}</span> of{' '}
            <span className="font-bold text-[#2c1b15]">{pagination.total}</span> customers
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
                  <span key={`ellipsis-${idx}`} className="px-1 text-[11px] font-semibold text-[#8a6d3b]">…</span>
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

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete customer"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="px-3 py-1.5 rounded-xl border border-[#e8e2d5] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              Delete
            </button>
          </div>
        }
      >
        <p className="text-xs text-[#7a6e67]">
          Delete {deleteTarget?.name}? This removes the customer record.
        </p>
      </ConfirmDialog>
    </DashboardLayout>
  );
}

export default CustomerRecordsPage;
