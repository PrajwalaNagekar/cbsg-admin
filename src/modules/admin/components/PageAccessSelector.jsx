import React, { useMemo, useState } from 'react';
import { Eye, Pencil, Search, X } from 'lucide-react';
import {
  ADMIN_PAGE_GROUPS,
  ALL_ADMIN_PAGES,
  buildPermissionsFromLists,
  normalizePermissions,
  summarizePermissions,
} from '../services/users.service';

export function PageAccessSelector({ value, onChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const permissions = useMemo(() => normalizePermissions(value), [value]);
  const { readCount, writeCount } = useMemo(
    () => summarizePermissions(permissions),
    [permissions]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ADMIN_PAGE_GROUPS;

    return ADMIN_PAGE_GROUPS.map((group) => ({
      ...group,
      pages: group.pages.filter(
        (p) =>
          p.label.toLowerCase().includes(q) ||
          p.path.toLowerCase().includes(q) ||
          group.group.toLowerCase().includes(q)
      ),
    })).filter((group) => group.pages.length > 0);
  }, [searchQuery]);

  const toggleView = (pageId) => {
    const current = permissions[pageId] || { view: false, edit: false };
    const nextView = !current.view;
    onChange({
      ...permissions,
      [pageId]: {
        view: nextView,
        edit: nextView ? current.edit : false,
      },
    });
  };

  const toggleEdit = (pageId) => {
    const current = permissions[pageId] || { view: false, edit: false };
    const nextEdit = !current.edit;
    onChange({
      ...permissions,
      [pageId]: {
        view: nextEdit ? true : current.view,
        edit: nextEdit,
      },
    });
  };

  const setGroupAccess = (pages, mode) => {
    const next = { ...permissions };
    for (const page of pages) {
      if (mode === 'full') {
        next[page.id] = { view: true, edit: true };
      } else if (mode === 'view') {
        next[page.id] = { view: true, edit: false };
      } else {
        next[page.id] = { view: false, edit: false };
      }
    }
    onChange(next);
  };

  const setAllAccess = (mode) => {
    const allIds = ALL_ADMIN_PAGES.map((p) => p.id);
    if (mode === 'full') {
      onChange(buildPermissionsFromLists(allIds, allIds));
    } else if (mode === 'view') {
      onChange(buildPermissionsFromLists(allIds, []));
    } else {
      onChange(buildPermissionsFromLists([], []));
    }
  };

  return (
    <div className="rounded-2xl border border-[#e8d9bd] bg-[#fdfaf4] overflow-hidden">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 bg-[#faf0da]/80 border-b border-[#ecd9b8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-[#2c1b15]">Page Access</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e7f7ed] text-[#0d7a3e] border border-[#c3eed4] text-[10.5px] font-semibold">
            <Eye className="w-3 h-3" />
            {readCount} View
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fef4e6] text-[#9e6212] border border-[#f6dfb8] text-[10.5px] font-semibold">
            <Pencil className="w-3 h-3" />
            {writeCount} Edit
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="relative">
            <Search className="w-3 h-3 text-[#8f8278] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter pages..."
              aria-label="Filter pages"
              className="w-36 sm:w-44 pl-7 pr-6 py-1 bg-white border border-[#e0cba4] rounded-lg text-[11px] text-[#2c1b15] placeholder-[#a2958b] focus:outline-none focus:border-[#c88a29]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear page filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setAllAccess('view')}
            className="px-2 py-1 rounded-lg bg-white border border-[#e0cba4] text-[10.5px] font-semibold text-[#5e4a2a] hover:bg-[#faf7f2] cursor-pointer"
          >
            All View
          </button>
          <button
            type="button"
            onClick={() => setAllAccess('full')}
            className="px-2 py-1 rounded-lg bg-[#2c1b15] text-[10.5px] font-semibold text-white hover:bg-[#432b22] cursor-pointer"
          >
            Full Access
          </button>
          <button
            type="button"
            onClick={() => setAllAccess('clear')}
            className="px-2 py-1 rounded-lg bg-white border border-[#e0cba4] text-[10.5px] font-semibold text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Grouped Pages List */}
      <div className="max-h-72 overflow-y-auto p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredGroups.length === 0 ? (
          <div className="md:col-span-2 py-6 text-center text-[11px] text-[#8f8278]">
            No pages match &quot;{searchQuery}&quot;.
          </div>
        ) : (
          filteredGroups.map((group) => (
            <div
              key={group.group}
              className="rounded-xl border border-[#ece3d2] bg-white overflow-hidden flex flex-col"
            >
              <div className="px-3 py-2 bg-[#faf6ee] border-b border-[#f0e7d5] flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a6d3b]">
                  {group.group}
                </span>
                <div className="flex items-center gap-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setGroupAccess(group.pages, 'view')}
                    className="px-1.5 py-0.5 rounded border border-[#e0cba4] bg-white text-[#5e4a2a] hover:bg-[#faf7f2] font-semibold cursor-pointer"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupAccess(group.pages, 'full')}
                    className="px-1.5 py-0.5 rounded bg-[#2c1b15] text-white hover:bg-[#432b22] font-semibold cursor-pointer"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupAccess(group.pages, 'clear')}
                    className="px-1.5 py-0.5 rounded border border-[#e0cba4] bg-white text-[#8f8278] hover:text-[#2c1b15] font-semibold cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#f5efe3]">
                {group.pages.map((page) => {
                  const state = permissions[page.id] || { view: false, edit: false };
                  return (
                    <div
                      key={page.id}
                      className="px-3 py-2 flex items-center justify-between gap-2 hover:bg-[#fcfaf5]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-semibold text-[#2c1b15] truncate">
                          {page.label}
                        </p>
                        <p className="text-[9.5px] font-mono text-[#8f8278] truncate">
                          {page.path}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <label
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10.5px] font-semibold cursor-pointer select-none transition-colors ${
                            state.view
                              ? 'bg-[#e7f7ed] text-[#0d7a3e] border-[#bfe8cf]'
                              : 'bg-white text-[#73665c] border-[#e8e2d5] hover:bg-[#faf7f2]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={state.view}
                            onChange={() => toggleView(page.id)}
                            className="accent-[#0d7a3e] w-3 h-3 cursor-pointer"
                          />
                          <span>View</span>
                        </label>

                        <label
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10.5px] font-semibold cursor-pointer select-none transition-colors ${
                            state.edit
                              ? 'bg-[#fef4e6] text-[#9e6212] border-[#f4d6a3]'
                              : 'bg-white text-[#73665c] border-[#e8e2d5] hover:bg-[#faf7f2]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={state.edit}
                            onChange={() => toggleEdit(page.id)}
                            className="accent-[#9e6212] w-3 h-3 cursor-pointer"
                          />
                          <span>Edit</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PageAccessSelector;

