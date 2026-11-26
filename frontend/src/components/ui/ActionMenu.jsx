import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { IconButton } from './IconButton.jsx';

export function ActionMenu({ items = [], ariaLabel = 'More actions', align = 'right' }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, placement: 'bottom' });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  const visibleItems = items.filter((item) => !item.hidden);

  useEffect(() => {
    if (!open) return undefined;

    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 192;
      const estimatedHeight = visibleItems.length * 38 + 16;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12;

      const top = openUpward ? rect.top - 6 : rect.bottom + 6;
      let left = align === 'right' ? rect.right - menuWidth : rect.left;
      left = Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8));

      setCoords({
        top,
        left,
        placement: openUpward ? 'top' : 'bottom',
      });
    };

    updatePosition();

    const focusTimer = window.setTimeout(() => {
      const firstBtn = menuRef.current?.querySelector('button:not([disabled])');
      firstBtn?.focus();
    }, 10);

    const handleMouseDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (!menuRef.current) return;
      const buttons = Array.from(menuRef.current.querySelectorAll('button:not([disabled])'));
      if (buttons.length === 0) return;

      const currentIdx = buttons.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = buttons[(currentIdx + 1) % buttons.length];
        next?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = buttons[(currentIdx - 1 + buttons.length) % buttons.length];
        prev?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        buttons[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        buttons[buttons.length - 1]?.focus();
      }
    };

    const handleScrollOrResize = () => {
      setOpen(false);
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, align, visibleItems.length]);

  if (visibleItems.length === 0) return null;

  return (
    <div className="inline-flex">
      <IconButton
        ref={triggerRef}
        icon={MoreVertical}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      />

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            tabIndex={-1}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              transform: coords.placement === 'top' ? 'translateY(-100%)' : undefined,
            }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setOpen(false);
                triggerRef.current?.focus();
              }
            }}
            className="z-50 w-48 bg-white rounded-card border border-line shadow-dropdown p-1.5"
          >
            {visibleItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.id || item.label || idx}>
                  {item.dividerBefore && <div className="my-1 border-t border-line" />}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpen(false);
                      item.onClick?.();
                    }}
                    className={cn(
                      'w-full px-2.5 py-2 rounded-control text-left text-small font-medium inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border',
                      item.disabled
                        ? 'opacity-50 cursor-not-allowed text-muted'
                        : item.destructive
                          ? 'text-danger hover:bg-danger-tint cursor-pointer'
                          : 'text-ink hover:bg-surface cursor-pointer',
                    )}
                  >
                    {Icon && (
                      <Icon
                        className={cn(
                          'w-4 h-4 shrink-0',
                          item.destructive ? 'text-danger' : 'text-muted',
                        )}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
