import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import CustomSelect from '../../../components/common/CustomSelect';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import { branchesService } from '../../admin/services/branches.service';
import { formatBranchLabel } from '../services/team.service';

const PAGE_SIZE = 10;

export function TeamTableView({ members, onSelectMember }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    let active = true;
    branchesService
      .getBranches()
      .then((list) => {
        if (active) setBranches(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        // Fallback cleanly to branches derived from members
      });
    return () => {
      active = false;
    };
  }, []);

  const branchOptions = useMemo(() => {
    const fromApi = branches
      .map((b) => formatBranchLabel(b.name, b.city))
      .filter((val) => val && val !== '—');
    const fromMembers = members
      .map((m) => m.branch)
      .filter((val) => val && val !== '—');
    const unique = Array.from(new Set([...fromApi, ...fromMembers]));
    return [
      { value: 'All', label: 'All branches' },
      ...unique.map((branch) => ({ value: branch, label: branch })),
    ];
  }, [branches, members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.code.toLowerCase().includes(q) ||
        (member.phone || '').toLowerCase().includes(q) ||
        member.branch.toLowerCase().includes(q);
      const matchesBranch = branchFilter === 'All' || member.branch === branchFilter;
      const matchesRole = roleFilter === 'All' || member.role === roleFilter;
      return matchesSearch && matchesBranch && matchesRole;
    });
  }, [members, searchQuery, branchFilter, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredMembers.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredMembers.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleBranchChange = (value) => {
    setBranchFilter(value);
    setPage(1);
  };

  const handleRoleChange = (value) => {
    setRoleFilter(value);
    setPage(1);
  };

  return (
    <div className="space-y-4">
    <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-xs overflow-hidden">
      {/* Controls Bar */}
      <div className="p-4 border-b border-[#e8e2d5] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-[#faf8f4]">
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8278] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search name, code, phone, branch..."
            className="w-full pl-9 pr-8 py-1.5 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] placeholder-[#a2958b] focus:outline-none focus:border-[#9e6212] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2">
          {/* Branch Filter */}
          <CustomSelect
            variant="surface"
            value={branchFilter}
            onChange={handleBranchChange}
            ariaLabel="Filter by branch"
            options={branchOptions}
            className="bg-white text-xs py-1.5"
          />

          {/* Role Filter */}
          <CustomSelect
            variant="surface"
            value={roleFilter}
            onChange={handleRoleChange}
            ariaLabel="Filter by role"
            options={[
              { value: 'All', label: 'All roles' },
              { value: 'Team Lead', label: 'Team Lead' },
              { value: 'Executive Manager', label: 'Executive Manager' },
            ]}
            align="right"
            className="bg-white text-xs py-1.5"
          />
        </div>
      </div>

      {/* Table Content */}
      <SmoothTableContainer>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#e8e2d5] bg-[#fbf9f5] text-[10.5px] uppercase tracking-wider text-[#8f8278] font-bold">
              <th className="py-3 px-4">Member</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Branch</th>
              <th className="py-3 px-4">Reports To</th>
              <th className="py-3 px-4 text-center">Customers</th>
              <th className="py-3 px-4 text-right">
                <span className="inline-flex items-center gap-1 justify-end">
                  Volume <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-3 px-4 text-right">Incentives</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f2ede4] text-xs">
            {paginatedMembers.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center text-xs text-[#8f8278]">
                  No team members matching your search or filters.
                </td>
              </tr>
            ) : (
              paginatedMembers.map((member) => (
                <tr
                  key={member.id}
                  className="hover:bg-[#faf7f2] transition-colors group cursor-pointer"
                  onClick={() => onSelectMember && onSelectMember(member)}
                >
                  {/* Member info */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-[#e8e2d5]"
                      />
                      <div>
                        <div className="font-bold text-[#2c1b15] group-hover:text-[#9e6212] transition-colors">
                          {member.name}
                        </div>
                        <div className="text-[10.5px] text-[#8f8278]">{member.code}</div>
                      </div>
                    </div>
                  </td>

                  {/* Phone */}
                  <td className="py-3 px-4 font-mono text-[#5e5148] whitespace-nowrap">
                    {member.phone || '—'}
                  </td>

                  {/* Role */}
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                        member.role === 'Team Lead'
                          ? 'bg-[#2c1b15] text-white'
                          : 'bg-[#eef2f6] text-[#334155]'
                      }`}
                    >
                      {member.role}
                    </span>
                  </td>

                  {/* Branch */}
                  <td className="py-3 px-4 text-[#443831] font-medium">{member.branch}</td>

                  {/* Reports to */}
                  <td className="py-3 px-4 text-[#73665c]">{member.reportsTo}</td>

                  {/* Customers */}
                  <td className="py-3 px-4 text-center font-semibold text-[#2c1b15]">
                    {member.customers}
                  </td>

                  {/* Volume */}
                  <td className="py-3 px-4 text-right font-bold text-[#2c1b15]">
                    {member.volume}
                  </td>

                  {/* Incentives */}
                  <td className="py-3 px-4 text-right font-bold text-[#9e6212]">
                    {member.incentives}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#e7f7ed] text-[#0d7a3e]">
                      {member.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div
                      className="inline-flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectMember && onSelectMember(member)}
                        className="p-1 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => alert(`Direct message channel opened for ${member.name}`)}
                        className="p-1 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                        title="Send Message"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </SmoothTableContainer>
    </div>

    {/* Pagination */}
    {filteredMembers.length > 0 && (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
        <p className="text-[11px] font-medium text-[#8a6d3b]">
          Showing{' '}
          <span className="font-bold text-[#2c1b15]">
            {rangeStart}–{rangeEnd}
          </span>{' '}
          of <span className="font-bold text-[#2c1b15]">{filteredMembers.length}</span> members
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
  );
}

export default TeamTableView;

