import React from 'react';
import { TbGridDots } from 'react-icons/tb';

/**
 * Sidebar toggle marks:
 * - expanded  → panel + left chevron (collapse)
 * - collapsed → TbGridDots (open)
 */
export function SidebarToggleIcon({ expanded = true, className = 'w-4 h-4' }) {
  if (expanded) {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="2.5"
          y="2.5"
          width="15"
          height="15"
          rx="3.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7.25 3V17"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M13.1 7.35L10.6 10L13.1 12.65"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return <TbGridDots className={className} aria-hidden="true" />;
}

export default SidebarToggleIcon;
