import React from 'react';
import { SidebarItem } from './SidebarItem';

/**
 * Sidebar nav group — label header plus its items (expand panel only).
 */
export function SidebarGroup({ group, onNavigate }) {
  return (
    <div>
      <div className="px-3 pb-2 flex items-center gap-2 select-none">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8774]">
          {group.group}
        </span>
        <span aria-hidden="true" className="flex-1 h-px bg-[#e6dccb]" />
      </div>

      <ul aria-label={group.group} className="space-y-0.5">
        {group.items.map((item) => (
          <SidebarItem
            key={item.name}
            item={item}
            variant="panel"
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </div>
  );
}

export default SidebarGroup;
