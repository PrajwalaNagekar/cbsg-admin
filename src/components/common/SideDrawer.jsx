import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const WIDTH_CLASS = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
  full: 'max-w-[min(100vw,42rem)]',
};

const EXIT_MS = 320;

/**
 * Right-side sliding drawer used project-wide instead of centered modals.
 * Keeps exit animation by staying mounted briefly after `isOpen` becomes false.
 */
export function SideDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  header,
  footer,
  children,
  width = 'lg',
  showClose = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  panelClassName = '',
  bodyClassName = 'p-6',
  zIndexClass = 'z-50',
}) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setEntered(true));
      });
      return () => cancelAnimationFrame(id);
    }

    setEntered(false);
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!mounted) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted || !closeOnEscape) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mounted, closeOnEscape, onClose]);

  if (!mounted || typeof document === 'undefined') return null;

  const widthClass = WIDTH_CLASS[width] || WIDTH_CLASS.lg;
  const hasDefaultHeader = Boolean(header) || title != null || showClose;

  return createPortal(
    <div className={`fixed inset-0 ${zIndexClass}`} role="presentation">
      <button
        type="button"
        aria-label="Close drawer overlay"
        className={`side-drawer-backdrop absolute inset-0 bg-stone-900/45 backdrop-blur-[2px] border-0 cursor-pointer ${
          entered ? 'side-drawer-backdrop--open' : ''
        }`}
        onClick={() => {
          if (closeOnBackdrop) onClose?.();
        }}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`side-drawer-panel absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden border-l border-[#e8e2d5] bg-white shadow-[-18px_0_48px_rgba(44,27,21,0.18)] ${widthClass} ${
          entered ? 'side-drawer-panel--open' : ''
        } ${panelClassName}`}
      >
        {hasDefaultHeader && (
          <div className="shrink-0 border-b border-[#f0eae0] bg-[#faf8f4]">
            {header != null ? (
              header
            ) : (
              <div className="flex items-start justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  {title != null && (
                    <h3
                      id={titleId}
                      className="text-sm font-bold text-[#2c1b15] truncate"
                    >
                      {title}
                    </h3>
                  )}
                  {subtitle != null && (
                    <p className="mt-0.5 text-[11px] text-[#8f8278]">{subtitle}</p>
                  )}
                </div>
                {showClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="shrink-0 p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className={`min-h-0 flex-1 overflow-y-auto ${bodyClassName}`}>
          {children}
        </div>

        {footer != null && (
          <div className="shrink-0 border-t border-[#f2ede4] bg-white px-5 py-3.5">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export default SideDrawer;
