import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CustomSelect from './CustomSelect';
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_SELECT_OPTIONS,
  normalizePageSize,
} from '../../utils/pagination';

/**
 * Shared table footer: range text, page-size select (5/10/25/50/100), page buttons.
 */
export function TablePagination({
  page = 1,
  totalPages = 1,
  total = 0,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
  onPageSizeChange,
  label = 'records',
  className = 'mt-4',
  alwaysShow = false,
}) {
  if (!alwaysShow && total <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(1, page || 1), safeTotalPages);
  const size = normalizePageSize(pageSize);
  const rangeStart = total === 0 ? 0 : (safePage - 1) * size + 1;
  const rangeEnd = Math.min(safePage * size, total);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)] ${className}`}
    >
      <p className="text-[11px] font-medium text-[#8a6d3b]">
        Showing{' '}
        <span className="font-bold text-[#2c1b15]">
          {rangeStart}–{rangeEnd}
        </span>{' '}
        of <span className="font-bold text-[#2c1b15]">{total}</span> {label}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8a6d3b]">
            Rows
          </span>
          <CustomSelect
            variant="compact"
            value={String(size)}
            onChange={(value) => {
              const next = normalizePageSize(value);
              onPageSizeChange?.(next);
            }}
            ariaLabel="Rows per page"
            options={PAGE_SIZE_SELECT_OPTIONS}
            className="min-w-[72px]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange?.(Math.max(1, safePage - 1))}
            disabled={safePage <= 1 || total === 0}
            aria-label="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {(total === 0
            ? [1]
            : Array.from({ length: safeTotalPages }, (_, i) => i + 1)
                .filter(
                  (n) =>
                    n === 1 ||
                    n === safeTotalPages ||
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
                onClick={() => onPageChange?.(item)}
                disabled={total === 0}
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
            onClick={() => onPageChange?.(Math.min(safeTotalPages, safePage + 1))}
            disabled={safePage >= safeTotalPages || total === 0}
            aria-label="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TablePagination;
