import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const EXIT_MS = 240;

/**
 * Centered confirmation popup with a smooth small→big open animation
 * and matching big→small close animation.
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  showClose = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  panelClassName = '',
  bodyClassName = 'px-5 py-4',
  zIndexClass = 'z-50',
}) {
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setEntered(false);
      let innerId = 0;
      const outerId = requestAnimationFrame(() => {
        innerId = requestAnimationFrame(() => setEntered(true));
      });
      return () => {
        cancelAnimationFrame(outerId);
        cancelAnimationFrame(innerId);
      };
    }

    setEntered(false);
    const exitTimer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(exitTimer);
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

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4`}
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog overlay"
        className={`confirm-dialog-backdrop absolute inset-0 bg-stone-900/45 backdrop-blur-[2px] border-0 cursor-pointer ${
          entered ? 'confirm-dialog-backdrop--open' : ''
        }`}
        onClick={() => {
          if (closeOnBackdrop) onClose?.();
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`confirm-dialog-panel relative w-full overflow-hidden rounded-2xl border border-[#e8e2d5] bg-white shadow-[0_24px_64px_rgba(44,27,21,0.22)] ${
          panelClassName || 'max-w-md'
        } ${entered ? 'confirm-dialog-panel--open' : ''}`}
      >
        {(title != null || showClose) && (
          <div className="flex items-start justify-between gap-3 border-b border-[#f0eae0] bg-[#faf8f4] px-5 py-4">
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

        <div className={bodyClassName}>{children}</div>

        {footer != null && (
          <div className="border-t border-[#f2ede4] bg-white px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default ConfirmDialog;
