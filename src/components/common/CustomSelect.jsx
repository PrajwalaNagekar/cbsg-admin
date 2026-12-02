import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

const TRIGGER_VARIANTS = {
  header:
    'bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/20 hover:border-white/30 rounded-full pl-4 pr-3 py-2 backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-[#fbd398]/50',
  surface:
    'bg-[#faf7f0] hover:bg-white text-xs sm:text-sm font-medium text-[#2c1b15] border border-[#e6dfd1] hover:border-[#d4a04a]/60 rounded-xl pl-3.5 pr-3 py-2 focus-visible:ring-2 focus-visible:ring-[#c88a29]/30',
  compact:
    'bg-white hover:bg-[#faf7f0] text-xs font-semibold text-[#2c1b15] border border-[#e6dfd1] hover:border-[#c88a29]/50 rounded-full pl-3.5 pr-3 py-1.5 shadow-xs focus-visible:ring-2 focus-visible:ring-[#c88a29]/30',
};

const ICON_TONE = {
  header: 'text-white/75',
  surface: 'text-[#8c7a6b]',
  compact: 'text-[#8c7a6b]',
};

const normalizeOptions = (options = []) =>
  options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? { value: opt.value ?? '', label: opt.label ?? String(opt.value ?? ''), disabled: Boolean(opt.disabled) }
      : { value: opt, label: String(opt), disabled: false },
  );

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  ariaLabel,
  title,
  id,
  variant = 'surface',
  icon: LeadingIcon = null,
  disabled = false,
  className = '',
  menuClassName = '',
  align = 'left',
}) {
  const generatedId = useId();
  const listboxId = `${id || generatedId}-listbox`;
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState({ top: 0, left: 0, minWidth: 160, placement: 'bottom' });

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selectedIndex = useMemo(
    () => normalizedOptions.findIndex((opt) => String(opt.value) === String(value ?? '')),
    [normalizedOptions, value],
  );
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null;

  const computeMenuPosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return null;

    const rect = triggerEl.getBoundingClientRect();
    const estimatedHeight = Math.min(normalizedOptions.length * 40 + 16, 280);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12;
    const minWidth = Math.max(rect.width, 168);

    let left = align === 'right' ? rect.right - minWidth : rect.left;
    left = Math.max(12, Math.min(left, window.innerWidth - minWidth - 12));

    const top = openUpward ? Math.max(12, rect.top - estimatedHeight - 6) : rect.bottom + 6;

    return {
      top,
      left,
      minWidth,
      placement: openUpward ? 'top' : 'bottom',
    };
  }, [align, normalizedOptions.length]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setHighlightedIndex(-1);
  }, []);

  const openMenu = useCallback(() => {
    if (disabled || normalizedOptions.length === 0) return;
    const nextPos = computeMenuPosition();
    if (nextPos) setMenuStyle(nextPos);
    const fallbackIdx = normalizedOptions.findIndex((opt) => !opt.disabled);
    setHighlightedIndex(selectedIndex >= 0 && !normalizedOptions[selectedIndex]?.disabled ? selectedIndex : fallbackIdx);
    setOpen(true);
  }, [computeMenuPosition, disabled, normalizedOptions, selectedIndex]);

  const toggleMenu = useCallback(() => {
    if (open) {
      closeMenu();
    } else {
      openMenu();
    }
  }, [closeMenu, open, openMenu]);

  const selectOption = useCallback(
    (opt) => {
      if (!opt || opt.disabled) return;
      onChange?.(opt.value);
      closeMenu();
      triggerRef.current?.focus();
    },
    [closeMenu, onChange],
  );

  // Close on outside click and keep portal aligned on scroll/resize
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (triggerRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) {
        return;
      }
      closeMenu();
    };

    const handleReposition = () => {
      const nextPos = computeMenuPosition();
      if (nextPos) setMenuStyle(nextPos);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [closeMenu, computeMenuPosition, open]);

  const moveHighlight = (step) => {
    if (normalizedOptions.length === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < normalizedOptions.length; i += 1) {
      next = (next + step + normalizedOptions.length) % normalizedOptions.length;
      if (!normalizedOptions[next].disabled) {
        setHighlightedIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          moveHighlight(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) {
          openMenu();
        } else {
          moveHighlight(-1);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!open) {
          openMenu();
        } else if (highlightedIndex >= 0 && normalizedOptions[highlightedIndex]) {
          selectOption(normalizedOptions[highlightedIndex]);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          closeMenu();
        }
        break;
      case 'Tab':
        if (open) closeMenu();
        break;
      default:
        break;
    }
  };

  const triggerVariantClass = TRIGGER_VARIANTS[variant] || TRIGGER_VARIANTS.surface;
  const iconToneClass = ICON_TONE[variant] || ICON_TONE.surface;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel || title || placeholder}
        title={title}
        disabled={disabled}
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
        className={cn(
          'inline-flex items-center justify-between gap-2.5 outline-none transition-all duration-150 cursor-pointer select-none whitespace-nowrap',
          disabled && 'opacity-50 cursor-not-allowed',
          triggerVariantClass,
          open && variant === 'header' && 'bg-white/20 border-white/40 ring-2 ring-[#fbd398]/35',
          open && variant !== 'header' && 'border-[#c88a29] ring-2 ring-[#c88a29]/15 bg-white',
          className,
        )}
      >
        <span className="inline-flex items-center gap-2 min-w-0 truncate">
          {LeadingIcon && <LeadingIcon className={cn('w-3.5 h-3.5 shrink-0', iconToneClass)} />}
          <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 shrink-0 transition-transform duration-200',
            iconToneClass,
            open && 'rotate-180',
          )}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel || title || placeholder}
            style={{
              position: 'fixed',
              top: menuStyle.top,
              left: menuStyle.left,
              minWidth: menuStyle.minWidth,
            }}
            className={cn(
              'z-[9999] max-h-68 overflow-y-auto rounded-2xl bg-white/95 backdrop-blur-md border border-[#e6dfd1] p-1.5',
              'shadow-[0_18px_42px_-12px_rgba(44,27,21,0.26),0_4px_12px_-4px_rgba(200,138,41,0.12)]',
              menuStyle.placement === 'top' ? 'origin-bottom' : 'origin-top',
              menuClassName,
            )}
          >
            {normalizedOptions.map((opt, idx) => {
              const isSelected = String(opt.value) === String(value ?? '');
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={`${String(opt.value)}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onMouseEnter={() => !opt.disabled && setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={() => selectOption(opt)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left text-xs sm:text-[13px] transition-colors cursor-pointer',
                    opt.disabled && 'opacity-40 cursor-not-allowed',
                    isSelected
                      ? 'bg-[#fef1db] text-[#9e6212] font-semibold'
                      : isHighlighted
                        ? 'bg-[#f6f2e9] text-[#2c1b15] font-medium'
                        : 'text-[#4a3529] font-medium hover:bg-[#f6f2e9] hover:text-[#2c1b15]',
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#c88a29] shrink-0" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

