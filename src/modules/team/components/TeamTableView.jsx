import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Eye,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import CustomSelect from '../../../components/common/CustomSelect';
import { SmoothTableContainer } from '../../../components/common/SmoothTableContainer';
import { branchesService } from '../../admin/services/branches.service';
import { formatBranchLabel } from '../services/team.service';
import TablePagination from '../../../components/common/TablePagination';
import { DEFAULT_PAGE_SIZE } from '../../../utils/pagination';

export function TeamTableView({ members, onSelectMember }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    let active = true;
    branchesService
      .getBranches({ page: 1, limit: 100 })
      .then((res) => {
        if (active) setBranches(Array.isArray(res?.branches) ? res.branches : []);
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

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + pageSize);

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
    <div
      className="rounded-2xl border border-[#e8d9bd] overflow-hidden shadow-[0_1px_2px_rgba(44,27,21,0.05),0_8px_24px_rgba(200,138,41,0.10)]"
      style={{ backgroundColor: '#faf0da' }}
    >
      {/* Controls Bar */}
      <div className="p-4 border-b border-[#ecd9b8] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-[#f3e7cf]/70">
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
      <SmoothTableContainer scrollClassName="bg-white/70">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#ecd9b8] bg-[#f3e7cf]/70 text-[10.5px] uppercase tracking-wider text-[#8a6d3b] font-semibold">
              <th className="py-3.5 px-4">Member</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Role</th>
              <th className="py-3.5 px-4">Branch</th>
              <th className="py-3.5 px-4">Reports To</th>
              <th className="py-3.5 px-4 text-center">Customers</th>
              <th className="py-3.5 px-4 text-right">
                <span className="inline-flex items-center gap-1 justify-end">
                  Volume <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-3.5 px-4 text-right">Incentives</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody
            key={paginatedMembers.map((m) => m.id).join('|') || 'empty'}
            className="divide-y divide-[#f0e4c8] text-xs table-body-reveal"
          >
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
                  className="hover:bg-[#f6ecd4] transition-colors group cursor-pointer"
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

    <TablePagination
      page={page}
      totalPages={totalPages}
      total={filteredMembers.length}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPage(1);
      }}
      label="members"
    />
    </div>
  );
}

export default TeamTableView;

