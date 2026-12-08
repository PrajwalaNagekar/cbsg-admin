import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Target,
  Search,
  X,
  ArrowUpDown,
  Briefcase,
  Crown,
  Users,
  Award,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import ConfirmDialog from '../../../components/common/ConfirmDialog';
import AddTargetModal from '../components/AddTargetModal';
import { targetsService } from '../services/targets.service';
import { notify } from '../../../utils/notify';

const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const SORT_OPTIONS = [
  { value: 'level:asc', label: 'Level L1 → L10' },
  { value: 'level:desc', label: 'Level L10 → L1' },
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'name:desc', label: 'Name Z–A' },
  { value: 'amount:desc', label: 'Amount high→low' },
  { value: 'amount:asc', label: 'Amount low→high' },
  { value: 'customer:desc', label: 'Customers high→low' },
  { value: 'customer:asc', label: 'Customers low→high' },
];

const levelRank = (levelNo = '') => {
  const match = String(levelNo).match(/(\d+)/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};

function TargetRoleCard({
  title,
  subtitle,
  icon: Icon,
  accentClass,
  targets,
  loading,
  isTeamLead = false,
  onAdd,
  onEdit,
  onDelete,
}) {
  return (
    <section className="flex flex-col rounded-2xl border border-[#e8e2d5] bg-white shadow-[0_8px_24px_rgba(44,27,21,0.04)] overflow-hidden">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ebe1] bg-[#faf7f2] px-5 py-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClass}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[#2c1b15]">{title}</h2>
              <span className="rounded-full bg-[#efe7d8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#5e4a2a]">
                {targets.length} {targets.length === 1 ? 'level' : 'levels'}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#7a6e67]">{subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2c1b15] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#432b22]"
        >
          <Plus className="h-3.5 w-3.5 text-[#cca04b]" />
          <span>Add target</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="flex-1 p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#7a6e67]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading targets…</span>
          </div>
        ) : targets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#e4dccd] bg-[#fcfaf6] py-12 text-center">
            <Target className="h-6 w-6 text-[#c8b9a2]" />
            <p className="mt-2 text-xs font-semibold text-[#5e5148]">
              No targets configured yet
            </p>
            <p className="mt-0.5 text-[11px] text-[#8a7e75]">
              Click “Add target” above to create a level.
            </p>
          </div>
        ) : (
          <div
            key={targets.map((t) => t.id).join('|')}
            className="space-y-3 table-body-reveal"
          >
          {targets.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-[#ece5d8] bg-[#fcfaf6] p-3.5 transition-colors hover:border-[#dccfb9]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg bg-[#2c1b15] px-2 font-mono text-[11px] font-bold text-[#cca04b]">
                    {t.levelNo}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-xs font-bold text-[#2c1b15]">
                        {t.name}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          t.isActive !== false
                            ? 'bg-[#e7f7ed] text-[#0f7642]'
                            : 'bg-[#f3efe6] text-[#8a7e75]'
                        }`}
                      >
                        {t.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => onEdit(t)}
                    className="cursor-pointer rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-[#efe8da] hover:text-[#2c1b15]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => onDelete(t)}
                    className="cursor-pointer rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div
                className={`mt-3 grid gap-2 rounded-lg border border-[#efe9dc] bg-white p-2.5 text-[11px] ${
                  isTeamLead ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
                }`}
              >
                <div>
                  <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                    Target Amount
                  </span>
                  <span className="font-mono font-bold text-[#2c1b15]">
                    {formatINR(t.amount)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                    Customers
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#2c1b15]">
                    <Users className="h-3 w-3 text-[#c88a29]" />
                    {t.customer}
                  </span>
                </div>
                {isTeamLead && (
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                      Managers
                    </span>
                    <span className="font-mono font-semibold text-[#2c1b15]">
                      {t.managerCount ?? 0}
                    </span>
                  </div>
                )}
                <div>
                  <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">
                    Prize
                  </span>
                  <span className="inline-flex items-start gap-1 font-semibold text-[#2c1b15]">
                    <Award className="mt-0.5 h-3 w-3 shrink-0 text-[#c88a29]" />
                    <span className="break-words">{t.prize || '—'}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function TargetsPage() {
  const [targets, setTargets] = useState([]);
  const [meta, setMeta] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortValue, setSortValue] = useState('level:asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultRole, setModalDefaultRole] = useState('EXECUTIVE_MANAGER');
  const [editingTarget, setEditingTarget] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [cachedPendingDelete, setCachedPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (pendingDelete) setCachedPendingDelete(pendingDelete);
  }, [pendingDelete]);

  const loadTargets = useCallback(
    (signal) => {
      const [rawSortBy, rawOrder] = sortValue.split(':');
      const isLevelSort = rawSortBy === 'level';
      const sortBy = isLevelSort ? 'createdAt' : rawSortBy;
      const order = isLevelSort ? 'asc' : rawOrder;
      return targetsService.getTargets(
        {
          page: 1,
          limit: 50,
          search: debouncedSearch || undefined,
          status: statusFilter || undefined,
          sortBy,
          order,
        },
        signal
      );
    },
    [debouncedSearch, statusFilter, sortValue]
  );

  const fetchTargets = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await loadTargets();
      setTargets(data.targets || []);
      setMeta(data.meta || { total: (data.targets || []).length });
    } catch (err) {
      setError(err.message || 'Failed to load targets.');
    } finally {
      setLoading(false);
    }
  }, [loadTargets]);

  useEffect(() => {
    const controller = new AbortController();
    loadTargets(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setTargets(data.targets || []);
        setMeta(data.meta || { total: (data.targets || []).length });
        setError('');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.message || 'Failed to load targets.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [loadTargets]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const sortIfLevel = useCallback(
    (list) => {
      if (sortValue === 'level:asc') {
        return [...list].sort(
          (a, b) => levelRank(a.levelNo) - levelRank(b.levelNo)
        );
      }
      if (sortValue === 'level:desc') {
        return [...list].sort(
          (a, b) => levelRank(b.levelNo) - levelRank(a.levelNo)
        );
      }
      return list;
    },
    [sortValue]
  );

  const managerTargets = useMemo(
    () =>
      sortIfLevel(
        targets.filter(
          (t) => t.role === 'EXECUTIVE_MANAGER' || t.role === 'MANAGER'
        )
      ),
    [targets, sortIfLevel]
  );

  const teamLeadTargets = useMemo(
    () => sortIfLevel(targets.filter((t) => t.role === 'TEAM_LEAD')),
    [targets, sortIfLevel]
  );

  const openCreate = (role = 'EXECUTIVE_MANAGER') => {
    setEditingTarget(null);
    setModalDefaultRole(role);
    setIsModalOpen(true);
  };

  const openEdit = (target) => {
    setEditingTarget(target);
    setModalDefaultRole(
      target.role === 'TEAM_LEAD' ? 'TEAM_LEAD' : 'EXECUTIVE_MANAGER'
    );
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      await targetsService.deleteTarget(pendingDelete.id);
      setTargets((current) => current.filter((t) => t.id !== pendingDelete.id));
      setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
      notify.success('Target deleted.');
      setPendingDelete(null);
    } catch (err) {
      notify.error(err.message || 'Failed to delete target.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Team & Incentives', 'Add Target']}
        title="Targets"
        subtitle={`${meta.total} target ${meta.total === 1 ? 'level' : 'levels'} configured across Manager & Team Lead`}
        onRefresh={fetchTargets}
        actions={
          <>
            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search name, level, prize"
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

            {/* Status filter */}
            <CustomSelect
              variant="header"
              value={statusFilter}
              onChange={setStatusFilter}
              ariaLabel="Filter by status"
              options={[
                { value: '', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
              className="min-w-[124px]"
            />

            {/* Sort */}
            <CustomSelect
              variant="header"
              icon={ArrowUpDown}
              value={sortValue}
              onChange={setSortValue}
              ariaLabel="Sort targets"
              title="Sort targets"
              options={SORT_OPTIONS}
              align="right"
              className="min-w-[152px]"
            />

            {/* Add target */}
            <button
              type="button"
              onClick={() => openCreate('EXECUTIVE_MANAGER')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none"
            >
              <Plus className="w-4 h-4" />
              <span>Add target</span>
            </button>
          </>
        }
        className="mb-5"
      />

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
          <button type="button" className="ml-2 underline" onClick={fetchTargets}>
            Retry
          </button>
        </div>
      )}

      {/* 2-Card Layout: Executive Manager & Team Lead */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TargetRoleCard
          title="Executive Manager"
          subtitle="Target slabs for Executive Managers"
          icon={Briefcase}
          accentClass="bg-[#2c1b15] text-[#cca04b]"
          targets={managerTargets}
          loading={loading}
          onAdd={() => openCreate('EXECUTIVE_MANAGER')}
          onEdit={openEdit}
          onDelete={setPendingDelete}
        />

        <TargetRoleCard
          title="Team Lead"
          subtitle="Target slabs for Team Leads"
          icon={Crown}
          accentClass="bg-[#fef1db] text-[#b46500]"
          targets={teamLeadTargets}
          loading={loading}
          isTeamLead
          onAdd={() => openCreate('TEAM_LEAD')}
          onEdit={openEdit}
          onDelete={setPendingDelete}
        />
      </div>

      <AddTargetModal
        key={`${editingTarget?.id || 'new'}-${modalDefaultRole}`}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTarget(null);
        }}
        target={editingTarget}
        defaultRole={modalDefaultRole}
        onCreated={fetchTargets}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete target"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              disabled={deleting}
              className="px-3 py-1.5 rounded-xl border border-[#e8e2d5] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        }
      >
        {(pendingDelete || cachedPendingDelete) && (
          <p className="text-xs text-[#7a6e67]">
            Delete {(pendingDelete || cachedPendingDelete).name} (
            {(pendingDelete || cachedPendingDelete).levelNo})? This cannot be
            undone.
          </p>
        )}
      </ConfirmDialog>
    </DashboardLayout>
  );
}

export default TargetsPage;
