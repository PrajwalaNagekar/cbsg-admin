import React from 'react';
import { NavLink } from 'react-router-dom';
import { SidebarTooltip } from './SidebarTooltip';

/**
 * Single sidebar navigation item.
 * `variant`:
 *  - "rail"   → icon-only dark collapsed rail
 *  - "panel"  → labeled row in expanded cream panel
 */
export function SidebarItem({ item, variant = 'panel', onNavigate }) {
  const Icon = item.icon;
  const badge = item.badge || null;
  const isRail = variant === 'rail';

  const link = (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'group relative flex items-center select-none border border-transparent',
          isRail
            ? 'justify-center w-11 h-11 mx-auto rounded-xl transition-[background-color,color,box-shadow,transform] duration-200 ease-out'
            : 'justify-between gap-2 px-3 py-2.5 mx-1 rounded-xl text-[13px] font-medium transition-colors duration-150',
          isActive
            ? isRail
              ? 'sidebar-rail-active'
              : 'sidebar-link-active text-ink'
            : isRail
              ? 'text-[#cbb8a4] hover:bg-[#3a281f] hover:text-[#f6e8d4]'
              : 'text-ink-soft hover:text-ink hover:bg-[#f3ebe0]',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <div className={`flex items-center min-w-0 ${isRail ? '' : 'gap-2.5'}`}>
            <span
              className={`relative flex items-center justify-center shrink-0 ${
                !isRail
                  ? `w-8 h-8 rounded-lg ${
                      isActive
                        ? 'bg-[#c88a29]/15 text-accent-dark'
                        : 'bg-transparent text-[#8a7b6a] group-hover:bg-white/70 group-hover:text-ink'
                    }`
                  : ''
              }`}
            >
              <Icon
                className={`sidebar-rail-icon transition-colors duration-200 ${
                  isRail ? 'w-[20px] h-[20px]' : 'w-[17px] h-[17px]'
                } ${
                  isRail
                    ? isActive
                      ? 'text-[#f5af38]'
                      : 'text-[#cbb8a4] group-hover:text-[#f6e8d4]'
                    : isActive
                      ? 'text-accent-dark'
                      : 'text-[#8a7b6a] group-hover:text-ink'
                }`}
                strokeWidth={1.7}
              />
              {isRail && badge && (
                <span
                  aria-hidden="true"
                  className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-[#241710] ${
                    badge.variant === 'warning' ? 'bg-[#f5af38]' : 'bg-emerald-400'
                  }`}
                />
              )}
            </span>
            {!isRail && <span className="truncate">{item.name}</span>}
          </div>

          {!isRail && badge && (
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border min-w-4 text-center ${
                badge.variant === 'warning'
                  ? 'bg-accent-soft text-accent-text border-accent-line'
                  : 'bg-mint text-mint-text border-mint-line'
              }`}
            >
              {badge.count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );

  if (!isRail) return <li>{link}</li>;

  return (
    <li>
      <SidebarTooltip label={item.name}>{link}</SidebarTooltip>
    </li>
  );
}

export default SidebarItem;
