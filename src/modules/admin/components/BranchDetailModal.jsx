import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Building2,
  MapPin,
  Crown,
  Briefcase,
  Pencil,
  Trash2,
  Loader2,
  Search,
  Users,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Hash,
} from 'lucide-react';
import { branchesService } from '../services/branches.service';

const PAGE_LIMIT = 15;

const STATUS_BADGE = {
  active: 'bg-[#e7f7ed] text-[#0f7642]',
  inactive: 'bg-[#fef1db] text-[#b46500]',
  blocked: 'bg-[#fee2e2] text-[#b91c1c]',
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || '?';

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export function BranchDetailModal({
  branch,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}) {
  const [details, setDetails] = useState(branch);
  const [loading, setLoading] = useState(Boolean(branch?.id));
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('team_lead'); // 'team_lead' | 'executive_manager'
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isOpen || !branch?.id) return;

    let active = true;
    branchesService
      .getBranchById(branch.id)
      .then((data) => {
        if (active && data) setDetails(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, branch]);

  const current = details || branch;

  const allStaff = useMemo(() => {
    if (!current) return [];
    const leads = (current.teamLeads || []).map((tl) => ({
      ...tl,
      role: 'team_lead',
      roleLabel: 'Team Lead',
    }));
    const managers = (current.managers || []).map((mgr) => ({
      ...mgr,
      role: 'executive_manager',
      roleLabel: 'Executive Manager',
    }));
    return [...leads, ...managers];
  }, [current]);

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allStaff.filter((member) => {
      if (member.role !== roleFilter) return false;
      if (!term) return true;
      return (
        member.name?.toLowerCase().includes(term) ||
        member.employeeId?.toLowerCase().includes(term) ||
        member.phone?.toLowerCase().includes(term) ||
        member.email?.toLowerCase().includes(term)
      );
    });
  }, [allStaff, roleFilter, search]);

  if (!isOpen || !branch) return null;

  const teamLeadCount = current.teamLeadCount ?? current.teamLeads?.length ?? 0;
  const managerCount = current.managerCount ?? current.managers?.length ?? 0;
  const totalStaff = teamLeadCount + managerCount;

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / PAGE_LIMIT));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_LIMIT;
  const visibleStaff = filteredStaff.slice(startIndex, startIndex + PAGE_LIMIT);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-[#e8e2d5] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#f0eae0] flex items-center justify-between gap-3 bg-[#faf8f4] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {current.photo ? (
              <img
                src={current.photo}
                alt={current.name}
                className="w-11 h-11 rounded-2xl object-cover border border-[#e8e2d5] shrink-0 shadow-xs"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-[#2c1b15] text-[#cca04b] flex items-center justify-center shrink-0 shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[#2c1b15] truncate">
                  {current.name}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#e7f7ed] text-[#0d7a3e]">
                  Active Branch
                </span>
              </div>
              <p className="text-[11px] text-[#7a6e67] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-[#c88a29]" />
                <span>
                  {current.state ? `${current.city}, ${current.state}` : current.city}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(current);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e0d6c5] bg-white hover:bg-[#f6f1e6] text-xs font-semibold text-[#2c1b15] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[#c88a29]" />
                <span>Edit</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(current);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
              aria-label="Close branch details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-5 text-xs overflow-y-auto flex-1">
          {/* Stat Highlights */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#efe7d8] bg-[#fcfaf6] p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#fef1db] text-[#b46500] flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10.5px] text-[#8f8278] font-medium">
                  Team Leads
                </span>
                <span className="text-lg font-bold text-[#2c1b15]">
                  {teamLeadCount}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#efe7d8] bg-[#fcfaf6] p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2c1b15] text-[#cca04b] flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10.5px] text-[#8f8278] font-medium">
                  Executive Managers
                </span>
                <span className="text-lg font-bold text-[#2c1b15]">
                  {managerCount}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#efe7d8] bg-[#fcfaf6] p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f3ede2] text-[#5e5148] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10.5px] text-[#8f8278] font-medium">
                  Total Staff
                </span>
                <span className="text-lg font-bold text-[#2c1b15]">
                  {totalStaff}
                </span>
              </div>
            </div>
          </div>

          {/* Branch Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#efe8dc] bg-[#fcfaf6] p-3.5 text-[11px]">
            <div className="flex items-center gap-2.5">
              <Hash className="w-3.5 h-3.5 text-[#c88a29] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                  Branch ID
                </span>
                <span className="font-mono font-semibold text-[#2c1b15] break-all">
                  {current.id}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#c88a29] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                  City / State
                </span>
                <span className="font-semibold text-[#2c1b15]">
                  {current.state ? `${current.city}, ${current.state}` : current.city}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className="w-3.5 h-3.5 text-[#c88a29] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                  Created
                </span>
                <span className="font-semibold text-[#2c1b15]">
                  {formatDateTime(current.createdAt)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className="w-3.5 h-3.5 text-[#c88a29] shrink-0" />
              <div>
                <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                  Last Updated
                </span>
                <span className="font-semibold text-[#2c1b15]">
                  {formatDateTime(current.updatedAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Staff Directory: Search + Role Filter + Max 15 Display */}
          <div className="rounded-2xl border border-[#e8e2d5] bg-[#faf8f4] overflow-hidden">
            <div className="p-3.5 border-b border-[#efe8dc] space-y-3 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-[#2c1b15]">
                    Branch Staff Directory
                  </h4>
                  <p className="text-[10.5px] text-[#8f8278]">
                    Showing up to {PAGE_LIMIT} members per view · search by name, ID, phone, or email
                  </p>
                </div>

                {/* Role Tabs */}
                <div className="inline-flex p-0.5 rounded-xl bg-[#f4efe5] border border-[#e8e2d5] text-[11px]">
                  {[
                    { key: 'team_lead', label: `Team Leads (${teamLeadCount})` },
                    {
                      key: 'executive_manager',
                      label: `Managers (${managerCount})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setRoleFilter(tab.key);
                        setPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                        roleFilter === tab.key
                          ? 'bg-[#2c1b15] text-white shadow-2xs'
                          : 'text-[#61554d] hover:text-[#2c1b15]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8f8278] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={
                    roleFilter === 'team_lead'
                      ? 'Search Team Leads by name, employee ID, phone, or email...'
                      : 'Search Executive Managers by name, employee ID, phone, or email...'
                  }
                  className="w-full pl-9 pr-8 py-2 bg-[#faf8f4] border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] placeholder:text-[#9c8f85] focus:outline-none focus:border-[#c88a29] focus:bg-white transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Fixed-Height Staff List */}
            <div className="h-64 overflow-y-auto bg-white">
              {loading ? (
                <div className="flex h-full items-center justify-center gap-2 text-xs text-[#8f8278]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading branch staff…</span>
                </div>
              ) : visibleStaff.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <Users className="w-6 h-6 text-[#cbbfa9]" />
                  <p className="mt-2 text-xs font-semibold text-[#5e5148]">
                    {search.trim()
                      ? `No matching ${roleFilter === 'team_lead' ? 'Team Lead' : 'Executive Manager'} found`
                      : `No ${roleFilter === 'team_lead' ? 'Team Leads' : 'Executive Managers'} assigned to this branch`}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#efe8dc]">
                  {visibleStaff.map((member) => {
                    const isLead = member.role === 'team_lead';
                    return (
                      <div
                        key={`${member.role}-${member.id}`}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#fcfaf6] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              isLead
                                ? 'bg-[#fef1db] text-[#b46500]'
                                : 'bg-[#2c1b15] text-[#cca04b]'
                            }`}
                          >
                            {getInitials(member.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-[#2c1b15] truncate">
                                {member.name}
                              </span>
                              {member.employeeId && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#f4efe5] font-mono text-[10px] font-semibold text-[#5e5148]">
                                  {member.employeeId}
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  isLead
                                    ? 'bg-[#fef1db] text-[#b46500]'
                                    : 'bg-[#eef2f6] text-[#334155]'
                                }`}
                              >
                                {member.roleLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 mt-0.5 text-[10.5px] text-[#7a6e67]">
                              {member.phone && (
                                <span className="inline-flex items-center gap-1 font-mono">
                                  <Phone className="w-3 h-3 text-[#b5a795]" />
                                  {member.phone}
                                </span>
                              )}
                              {member.email && (
                                <span className="inline-flex items-center gap-1 truncate">
                                  <Mail className="w-3 h-3 text-[#b5a795]" />
                                  {member.email}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                            STATUS_BADGE[member.status] ||
                            'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {member.status || 'active'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pagination Footer (15 per page) */}
            {!loading && filteredStaff.length > 0 && (
              <div className="px-4 py-2.5 border-t border-[#efe8dc] bg-[#faf8f4] flex items-center justify-between text-[11px] text-[#7a6e67]">
                <span>
                  Showing{' '}
                  <strong className="text-[#2c1b15]">
                    {startIndex + 1}–{Math.min(startIndex + PAGE_LIMIT, filteredStaff.length)}
                  </strong>{' '}
                  of <strong className="text-[#2c1b15]">{filteredStaff.length}</strong>
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5dccb] bg-white text-[#2c1b15] hover:bg-[#f5efe4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      aria-label="Previous staff page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1.5 font-semibold text-[#2c1b15]">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5dccb] bg-white text-[#2c1b15] hover:bg-[#f5efe4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      aria-label="Next staff page"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#f2ede4] flex items-center justify-end bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#2c1b15] text-white rounded-xl text-xs font-semibold hover:bg-[#432b22] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default BranchDetailModal;
