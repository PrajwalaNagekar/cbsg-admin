import React, { useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';

export function OrgChartNode({
  lead,
  onSelectMember,
  onQuickMoveExec,
  onQuickDemoteLead,
  allLeads = [],
}) {
  const [quickMenuOpen, setQuickMenuOpen] = useState(null); // id of member with open quick move menu

  return (
    <div className="flex flex-col space-y-2 relative">
      {/* Team Lead Card Container */}
      <div className="relative">
        {/* Team Lead Floating Pill Badge */}
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#2c1b15] text-white tracking-wide shadow-xs">
              Team Lead
            </span>
          </div>

          {/* Quick Actions Dropdown for Mobile / Accessibility */}
          {allLeads.filter((l) => l.id !== lead.id).length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setQuickMenuOpen(quickMenuOpen === lead.id ? null : lead.id)}
                className="text-[10.5px] font-medium text-[#7a6d63] hover:text-[#2c1b15] bg-[#ede7dc]/60 hover:bg-[#ede7dc] px-2 py-0.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                title="Quick move options"
              >
                <span>Move</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {quickMenuOpen === lead.id && (
                <div className="absolute right-0 top-6 z-30 w-52 bg-white rounded-xl shadow-lg border border-[#e8e2d5] p-2 text-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#8f8278] px-2 py-1">
                    Nest under Team Lead:
                  </div>
                  {allLeads
                    .filter((l) => l.id !== lead.id)
                    .map((target) => (
                      <button
                        key={target.id}
                        type="button"
                        onClick={() => {
                          onQuickDemoteLead(lead.id, target.id);
                          setQuickMenuOpen(null);
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[#2c1b15] hover:bg-[#faf7f2] font-medium transition-colors flex items-center justify-between"
                      >
                        <span>{target.name}</span>
                        <span className="text-[10px] text-[#8f8278]">{target.branch}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Team Lead Main Card */}
        <div
          onClick={() => onSelectMember && onSelectMember(lead)}
          className="bg-white rounded-2xl border border-[#e8e2d5] hover:border-[#c88a29]/70 hover:shadow-md p-4 shadow-xs transition-all cursor-pointer select-none group relative"
        >
          {/* Header Row: Avatar + Info */}
          <div className="flex items-center gap-2.5">
            <img
              src={lead.avatar}
              alt={lead.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#f6f4ed] shrink-0 pointer-events-none"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-[#2c1b15] truncate group-hover:text-[#9e6212] transition-colors">
                {lead.name}
              </h4>
              <p className="text-[11px] text-[#8f8278] truncate">
                {lead.role} · {lead.code} · {lead.branch}
              </p>
              {lead.phone && (
                <p className="text-[10.5px] font-mono text-[#61554d] flex items-center gap-1 mt-0.5 truncate">
                  <Phone className="w-2.5 h-2.5 text-[#c88a29] shrink-0" />
                  <span>{lead.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* Stats Row */}
          <div className="mt-3.5 grid grid-cols-3 gap-2 pt-3 border-t border-[#f4ede2] text-left">
            <div>
              <span className="text-[10px] text-[#8f8278] font-medium block">Customers</span>
              <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">{lead.customers}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#8f8278] font-medium block">Volume</span>
              <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">{lead.volume}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#8f8278] font-medium block">Incentives</span>
              <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">{lead.incentives}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subordinates / Executive Managers Container */}
      {lead.subordinates && lead.subordinates.length > 0 && (
        <div className="relative pl-6 space-y-2.5 pt-1">
          {/* Vertical Connector Branch Line */}
          <div className="absolute left-3 top-0 bottom-4 w-px bg-[#d8d0c2]" />

          {lead.subordinates.map((sub) => (
              <div
                key={sub.id}
                onClick={() => onSelectMember && onSelectMember(sub)}
                className="relative bg-white rounded-2xl border border-[#e8e2d5] hover:border-[#c88a29]/70 hover:shadow-md p-3 shadow-xs transition-all cursor-pointer flex flex-col justify-between group select-none"
              >
                {/* Horizontal Elbow connector to left vertical line */}
                <div className="absolute -left-3 top-6 w-3 h-px bg-[#d8d0c2]" />

                <div className="flex items-center gap-2">
                  <img
                    src={sub.avatar}
                    alt={sub.name}
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-[#f6f4ed] shrink-0 pointer-events-none"
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="text-[11.5px] font-bold text-[#2c1b15] truncate group-hover:text-[#9e6212] transition-colors">
                      {sub.name}
                    </h5>
                    <p className="text-[10.5px] text-[#8f8278] truncate">
                      {sub.role} · {sub.code} · {sub.branch}
                    </p>
                    {sub.phone && (
                      <p className="text-[10px] font-mono text-[#61554d] flex items-center gap-1 mt-0.5 truncate">
                        <Phone className="w-2.5 h-2.5 text-[#c88a29] shrink-0" />
                        <span>{sub.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Quick Reassign Menu for Mobile / Touch */}
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setQuickMenuOpen(quickMenuOpen === sub.id ? null : sub.id)
                      }
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-all text-[10px] font-medium"
                      title="Move Executive"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {quickMenuOpen === sub.id && (
                      <div className="absolute right-0 top-6 z-30 w-48 bg-white rounded-xl shadow-lg border border-[#e8e2d5] p-2 text-xs space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#8f8278] px-2 py-1">
                          Move to Team Lead:
                        </div>
                        {allLeads
                          .filter((l) => l.id !== lead.id)
                          .map((target) => (
                            <button
                              key={target.id}
                              type="button"
                              onClick={() => {
                                onQuickMoveExec(sub.id, target.id);
                                setQuickMenuOpen(null);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[#2c1b15] hover:bg-[#faf7f2] font-medium transition-colors flex items-center justify-between"
                            >
                              <span>{target.name}</span>
                              <span className="text-[10px] text-[#8f8278]">{target.branch}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Subordinate stats row */}
                <div className="mt-2.5 grid grid-cols-3 gap-2 pt-2 border-t border-[#f4ede2] text-left">
                  <div>
                    <span className="text-[9.5px] text-[#8f8278] font-medium block">Customers</span>
                    <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">
                      {sub.customers}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] text-[#8f8278] font-medium block">Volume</span>
                    <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">{sub.volume}</span>
                  </div>
                  <div>
                    <span className="text-[9.5px] text-[#8f8278] font-medium block">Incentives</span>
                    <span className="text-xs font-bold text-[#2c1b15] mt-0.5 block">
                      {sub.incentives}
                    </span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default OrgChartNode;
