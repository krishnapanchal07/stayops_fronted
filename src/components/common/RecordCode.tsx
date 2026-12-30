import { cn } from '@/utils/cn';

/**
 * A record ID shown on one line. Long IDs are cut short with "…", but the whole value stays
 * in the page: hovering shows it, and selecting the cell copies it.
 */
export function RecordCode({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn('block max-w-52 truncate', className)} title={value}>
      {value}
    </span>
  );
}
