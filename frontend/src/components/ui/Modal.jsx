import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { IconButton } from './IconButton.jsx';

const SIZE_CLASSES = {
  440: 'max-w-[440px]',
  520: 'max-w-[520px]',
  560: 'max-w-[560px]',
  640: 'max-w-[640px]',
};

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => !el.hasAttribute('aria-hidden'));
}

export function Modal({
  isOpen,
  onClose,
  title,
  ariaLabelledBy,
  size = 520,
  busy = false,
  footer,
  children,
}) {
  const titleId = useId();
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);

  useEffect(() => {
    onCloseRef.current = onClose;
    busyRef.current = busy;
  }, [onClose, busy]);

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;

    const focusTimer = window.setTimeout(() => {
      if (panelRef.current?.contains(document.activeElement)) return;
      const focusable = getFocusableElements(panelRef.current);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        panelRef.current?.focus();
      }
    }, 10);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!busyRef.current) {
          e.stopPropagation();
          onCloseRef.current();
        }
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements(panelRef.current);
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || document.activeElement === panelRef.current) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close modal"
        disabled={busy}
        onClick={() => {
          if (!busy) onClose();
        }}
        className="fixed inset-0 bg-ink/50 border-0 p-0 cursor-default"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : ariaLabelledBy}
        tabIndex={-1}
        className={cn(
          'relative z-10 w-[90%] sm:w-full bg-white rounded-modal shadow-modal flex flex-col max-h-[90vh] focus:outline-none',
          SIZE_CLASSES[size] || SIZE_CLASSES[520],
        )}
      >
        {title && (
          <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-4 shrink-0">
            <h3 id={titleId} className="text-h3 font-semibold text-ink">
              {title}
            </h3>
            <IconButton icon={X} aria-label="Close modal" disabled={busy} onClick={onClose} />
          </div>
        )}

        <div
          className={cn(
            'px-6 overflow-y-auto flex-1',
            !title ? 'pt-6' : 'pt-0',
            footer ? 'pb-6' : 'pb-6',
          )}
        >
          {children}
        </div>

        {footer && (
          <div className="px-6 py-4 border-t border-line flex items-center justify-end gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
