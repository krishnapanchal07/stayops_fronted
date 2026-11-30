import { cn } from '@/utils/cn';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '@/components/ui/IconButton';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

interface DropdownProps {
  trigger: ReactNode;
  iconTriggerLabel?: string;
  items: DropdownItem[];
  align?: 'left' | 'right';
}

export function Dropdown({ trigger, iconTriggerLabel, items, align = 'right' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useLayoutEffect(() => {
    const anchor = containerRef.current;
    const menu = menuRef.current;
    if (!open || !anchor || !menu) return;

    const placeMenu = () => {
      const margin = 8;
      const gap = 6;
      const triggerBounds = anchor.getBoundingClientRect();
      const tableBounds = anchor.closest('[data-table-scroll]')?.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const naturalHeight = menu.scrollHeight + menu.offsetHeight - menu.clientHeight;
      const above = Math.max(0, triggerBounds.top - gap - margin);
      const below = Math.max(0, height - triggerBounds.bottom - gap - margin);
      const tableBelow = tableBounds ? tableBounds.bottom - triggerBounds.bottom - gap : Infinity;
      const opensUp = naturalHeight > Math.min(below, tableBelow) && (above >= naturalHeight || above > below);
      menu.style.maxHeight = `${opensUp ? above : below}px`;
      const left = align === 'right' ? triggerBounds.right - menu.offsetWidth : triggerBounds.left;
      menu.style.left = `${Math.max(margin, Math.min(left, width - menu.offsetWidth - margin))}px`;
      menu.style.top = `${opensUp ? triggerBounds.top - gap - menu.offsetHeight : triggerBounds.bottom + gap}px`;
      menu.style.visibility = 'visible';
    };
    placeMenu();
    menu.querySelector('button')?.focus({ preventScroll: true });

    const closeIfOutside = (event: Event) => {
      if (event.target instanceof Node && !anchor.contains(event.target) && !menu.contains(event.target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        anchor.querySelector<HTMLElement>('[aria-haspopup="menu"]')?.focus({ preventScroll: true });
      }
    };
    const closeOnScroll = (event: Event) => {
      if (event.target instanceof Node && menu.contains(event.target)) return;
      setOpen(false);
    };

    document.addEventListener('pointerdown', closeIfOutside);
    document.addEventListener('focusin', closeIfOutside);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', placeMenu);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside);
      document.removeEventListener('focusin', closeIfOutside);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', placeMenu);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [align, open, items.length]);

  return (
    <div ref={containerRef} className="relative">
      {iconTriggerLabel ? (
        <IconButton
          label={iconTriggerLabel}
          variant="ghost"
          size="sm"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((current) => !current)}
        >
          {trigger}
        </IconButton>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((current) => !current)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setOpen((current) => !current);
            }
          }}
        >
          {trigger}
        </div>
      )}
      {open ? createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          className="invisible fixed top-0 left-0 z-[60] w-max min-w-[min(12rem,calc(100vw-16px))] max-w-[calc(100vw-16px)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface p-1 shadow-[var(--shadow-overlay)]"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-background',
                item.danger ? 'text-danger' : 'text-text',
              )}
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
