import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Building2,
  X,
  Pencil,
  Trash2,
  Crown,
  Briefcase,
  AlertTriangle,
  ArrowRightLeft,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import { LoadingState } from '../../../components/common/Loader';
import AddBranchModal from '../components/AddBranchModal';
import BranchDetailModal from '../components/BranchDetailModal';
import { branchesService } from '../services/branches.service';
import { notify } from '../../../utils/notify';

const PAGE_SIZE = 9;

export function BranchesPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [cachedPendingDelete, setCachedPendingDelete] = useState(null);
  const [transferTargetId, setTransferTargetId] = useState('');
  const [transferring, setTransferring] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (pendingDelete) setCachedPendingDelete(pendingDelete);
  }, [pendingDelete]);

  const loadBranches = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await branchesService.getBranches();
      setBranches(data);
    } catch (err) {
      setError(err.message || 'Failed to load branches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    branchesService
      .getBranches(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setBranches(data);
        setError('');
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || 'Failed to load branches.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, []);

  const handleAddBranch = async (newBranch) => {
    try {
      const created = await branchesService.createBranch(newBranch);
      setBranches((prev) => [created, ...prev]);
      setPage(1);
      notify.success(`Branch "${created.name}" created.`);
    } catch (err) {
      notify.error(err.message || 'Failed to create branch.');
      throw err;
    }
  };

  const handleUpdateBranch = async (id, payload) => {
    try {
      const updated = await branchesService.updateBranch(id, payload);
      setBranches((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      if (selectedBranch?.id === id) {
        setSelectedBranch(updated);
      }
      notify.success(`Branch "${updated.name}" updated.`);
    } catch (err) {
      notify.error(err.message || 'Failed to update branch.');
      throw err;
    }
  };

  const openDeleteModal = (branch) => {
    setPendingDelete(branch);
    setTransferTargetId('');
  };

  const closeDeleteModal = () => {
    setPendingDelete(null);
    setTransferTargetId('');
  };

  const handleTransferStaff = async () => {
    if (!pendingDelete || !transferTargetId) return;
    try {
      setTransferring(true);
      const res = await branchesService.transferBranchStaff(
        pendingDelete.id,
        transferTargetId
      );
      const fresh = await branchesService.getBranches();
      setBranches(fresh);
      const refreshedSource = fresh.find((b) => b.id === pendingDelete.id);
      setPendingDelete(
        refreshedSource || {
          ...pendingDelete,
          teamLeadCount: 0,
          managerCount: 0,
        }
      );
      if (selectedBranch?.id === pendingDelete.id && refreshedSource) {
        setSelectedBranch(refreshedSource);
      }
      setTransferTargetId('');
      notify.success(
        `Transferred ${res?.transferredCount || 0} staff member(s) to the selected branch.`
      );
    } catch (err) {
      notify.error(err.message || 'Failed to transfer staff.');
    } finally {
      setTransferring(false);
    }
  };

  const handleDeleteBranch = async (useTransfer = false) => {
    if (!pendingDelete) return;
    const hasStaff =
      (pendingDelete.teamLeadCount || 0) + (pendingDelete.managerCount || 0) > 0;

    if (hasStaff && (!useTransfer || !transferTargetId)) {
      notify.error('Transfer all Team Leads and Managers to another branch first.');
      return;
    }

    try {
      setDeleting(true);
      await branchesService.deleteBranch(
        pendingDelete.id,
        hasStaff ? transferTargetId : null
      );
      if (hasStaff) {
        await loadBranches();
      } else {
        setBranches((prev) => prev.filter((b) => b.id !== pendingDelete.id));
      }
      if (selectedBranch?.id === pendingDelete.id) {
        setSelectedBranch(null);
      }
      notify.success(`Branch "${pendingDelete.name}" deleted.`);
      closeDeleteModal();
    } catch (err) {
      notify.error(err.message || 'Failed to delete branch.');
    } finally {
      setDeleting(false);
    }
  };

  const openCreateModal = () => {
    setEditingBranch(null);
    setIsBranchModalOpen(true);
  };

  const openEditModal = (branch) => {
    setEditingBranch(branch);
    setIsBranchModalOpen(true);
  };

  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter((branch) => {
      const name = (branch.name || '').toLowerCase();
      const city = (branch.city || '').toLowerCase();
      const state = (branch.state || '').toLowerCase();
      const location = state ? `${city}, ${state}` : city;
      return (
        name.includes(q) ||
        city.includes(q) ||
        state.includes(q) ||
        location.includes(q)
      );
    });
  }, [branches, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBranches.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedBranches = filteredBranches.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredBranches.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredBranches.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const deleteTarget = pendingDelete || cachedPendingDelete;
  const pendingHasStaff = deleteTarget
    ? (deleteTarget.teamLeadCount || 0) + (deleteTarget.managerCount || 0) > 0
    : false;
  const otherBranches = deleteTarget
    ? branches.filter((b) => b.id !== deleteTarget.id)
    : [];

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Administration', 'Branches']}
        title="Branches"
        subtitle={
          searchQuery.trim()
            ? `${filteredBranches.length} of ${branches.length} branch${branches.length === 1 ? '' : 'es'}`
            : `${branches.length} branch${branches.length === 1 ? '' : 'es'}`
        }
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search branch, city, or state"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search branches"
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

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add branch</span>
            </button>
          </>
        }
        className="mb-5"
      />
      <div className="space-y-5 max-w-7xl mx-auto pb-16">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
            <button type="button" className="ml-2 underline" onClick={loadBranches}>
              Retry
            </button>
          </div>
        )}

        <div className="flex min-h-[32rem] flex-col gap-5">
          <div className="flex min-h-0 flex-1 flex-col">
            {loading ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-[#e8e2d5] bg-white py-16 shadow-2xs">
                <LoadingState label="Loading branches..." />
              </div>
            ) : branches.length === 0 && !error ? (
              <div className="flex flex-1 items-center justify-center rounded-2xl border border-[#e8e2d5] bg-white p-12 text-center text-xs text-[#8a7e75]">
                No branches yet. Click &ldquo;Add branch&rdquo; to create one.
              </div>
            ) : filteredBranches.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-2xl border border-[#e8e2d5] bg-white p-12 text-center">
                <p className="text-xs text-[#8a7e75]">
                  No branches found matching &ldquo;{searchQuery.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#e8e2d5] bg-[#faf7f2] text-[11px] font-semibold text-[#2c1b15] hover:bg-[#f2ece0] cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid flex-1 content-start grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {paginatedBranches.map((branch) => (
                  <div
                    key={branch.id}
                    onClick={() => setSelectedBranch(branch)}
                    className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs hover:border-[#c88a29]/60 hover:shadow-md transition-all cursor-pointer group h-fit"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {branch.photo ? (
                          <img
                            src={branch.photo}
                            alt={branch.name}
                            className="w-10 h-10 rounded-full object-cover border border-[#e8e2d5] shrink-0 shadow-2xs group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#2c1b15] text-[#cca04b] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                            <Building2 className="w-4.5 h-4.5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs font-bold text-[#2c1b15] truncate group-hover:text-[#9e6212] transition-colors">
                            {branch.name}
                          </h3>
                          <p className="text-[11px] text-[#8f8278] truncate mt-0.5">
                            {branch.state
                              ? `${branch.city}, ${branch.state}`
                              : branch.city}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          title="Edit branch"
                          onClick={() => openEditModal(branch)}
                          className="p-1.5 text-stone-400 hover:text-[#2c1b15] hover:bg-[#f6f2e9] rounded-lg transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete branch"
                          onClick={() => openDeleteModal(branch)}
                          className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#faf7f2] border border-[#f2ece0] p-2.5 text-[11px]">
                      <div className="flex items-center gap-2">
                        <Crown className="w-3.5 h-3.5 text-[#b46500] shrink-0" />
                        <div>
                          <span className="text-[10px] text-[#8f8278] block">
                            Team Leads
                          </span>
                          <span className="font-bold text-[#2c1b15]">
                            {branch.teamLeadCount ?? 0}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-[#2c1b15] shrink-0" />
                        <div>
                          <span className="text-[10px] text-[#8f8278] block">
                            Managers
                          </span>
                          <span className="font-bold text-[#2c1b15]">
                            {branch.managerCount ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#f7f2ea]">
                      <span className="text-[10px] text-[#8f8278] font-normal block">
                        Created
                      </span>
                      <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">
                        {branch.createdAt
                          ? new Date(branch.createdAt).toLocaleDateString(
                              'en-IN',
                              {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              }
                            )
                          : '—'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination — always at bottom, including empty states */}
          {!loading && (
            <div className="mt-auto flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
              <p className="text-[11px] font-medium text-[#8a6d3b]">
                Showing{' '}
                <span className="font-bold text-[#2c1b15]">
                  {rangeStart}–{rangeEnd}
                </span>{' '}
                of{' '}
                <span className="font-bold text-[#2c1b15]">
                  {filteredBranches.length}
                </span>{' '}
                branch{filteredBranches.length === 1 ? '' : 'es'}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1 || filteredBranches.length === 0}
                  aria-label="Previous page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {(filteredBranches.length === 0
                  ? [1]
                  : Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (n) =>
                          n === 1 ||
                          n === totalPages ||
                          Math.abs(n - safePage) <= 1
                      )
                      .reduce((acc, n, idx, arr) => {
                        if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
                        acc.push(n);
                        return acc;
                      }, [])
                ).map((item, idx) =>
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
                      disabled={filteredBranches.length === 0}
                      aria-label={`Page ${item}`}
                      aria-current={item === safePage ? 'page' : undefined}
                      className={`h-8 min-w-8 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:cursor-not-allowed ${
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
                  disabled={
                    safePage >= totalPages || filteredBranches.length === 0
                  }
                  aria-label="Next page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add / Edit Branch Modal */}
        <AddBranchModal
          key={editingBranch?.id || 'new-branch'}
          isOpen={isBranchModalOpen}
          branch={editingBranch}
          onClose={() => {
            setIsBranchModalOpen(false);
            setEditingBranch(null);
          }}
          onAddBranch={handleAddBranch}
          onUpdateBranch={handleUpdateBranch}
        />

        {/* Branch Detail Modal */}
        <BranchDetailModal
          key={selectedBranch?.id || 'branch-detail'}
          branch={selectedBranch}
          isOpen={Boolean(selectedBranch)}
          onClose={() => setSelectedBranch(null)}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
        />

        {/* Delete / Transfer Branch */}
        <ConfirmDialog
          isOpen={Boolean(pendingDelete)}
          onClose={closeDeleteModal}
          title="Delete branch"
          subtitle={
            deleteTarget
              ? `${deleteTarget.name} · ${deleteTarget.city}`
              : undefined
          }
          bodyClassName="p-5 space-y-4"
          panelClassName="max-w-lg"
        >
          {deleteTarget &&
            (pendingHasStaff ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Cannot delete directly</p>
                    <p className="text-[11px] mt-0.5 text-amber-800">
                      This branch currently has{' '}
                      <strong>{deleteTarget.teamLeadCount || 0}</strong> Team Lead(s) and{' '}
                      <strong>{deleteTarget.managerCount || 0}</strong> Executive Manager(s).
                      Transfer all staff to another branch before deleting.
                    </p>
                  </div>
                </div>

                {otherBranches.length === 0 ? (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                    No other branch exists to transfer staff to. Create another branch first.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-[11px] font-semibold text-[#61554d]">
                      Transfer all Team Leads & Managers to *
                    </label>
                    <CustomSelect
                      variant="surface"
                      value={transferTargetId}
                      onChange={setTransferTargetId}
                      ariaLabel="Destination branch"
                      options={[
                        { value: '', label: 'Select destination branch...' },
                        ...otherBranches.map((b) => ({
                          value: b.id,
                          label: `${b.name} (${b.city})`,
                        })),
                      ]}
                      className="w-full bg-white text-xs"
                    />
                  </div>
                )}

                <div className="pt-2 border-t border-[#f2ede4] flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeDeleteModal}
                    disabled={transferring || deleting}
                    className="px-3.5 py-2 rounded-xl border border-[#e8e2d5] text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
                  >
                    Cancel
                  </button>
                  {otherBranches.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={handleTransferStaff}
                        disabled={!transferTargetId || transferring || deleting}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2c1b15] hover:bg-[#432b22] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5 text-[#cca04b]" />
                        <span>{transferring ? 'Transferring…' : 'Transfer All'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBranch(true)}
                        disabled={!transferTargetId || transferring || deleting}
                        className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        {deleting ? 'Deleting…' : 'Transfer & Delete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#7a6e67]">
                  No Team Leads or Executive Managers are assigned to{' '}
                  <span className="font-semibold text-[#2c1b15]">
                    {deleteTarget.name}
                  </span>
                  . Are you sure you want to delete this branch? This cannot be undone.
                </p>
                <div className="pt-2 border-t border-[#f2ede4] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeDeleteModal}
                    disabled={deleting}
                    className="px-3.5 py-2 rounded-xl border border-[#e8e2d5] text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBranch(false)}
                    disabled={deleting}
                    className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {deleting ? 'Deleting…' : 'Delete Branch'}
                  </button>
                </div>
              </>
            ))}
        </ConfirmDialog>
      </div>
    </DashboardLayout>
  );
}

export default BranchesPage;
