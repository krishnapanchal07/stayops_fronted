import { Pagination } from '@/components/common/Pagination';
import { DashboardEmptyMessage } from '@/components/dashboard/DashboardEmptyMessage';
import { useState, type ReactNode } from 'react';

const PAGE_SIZE = 7;

interface DashboardRowsProps<T> {
  items: T[];
  emptyMessage: string;
  children: (rows: T[]) => ReactNode;
}

export function DashboardRows<T>({ items, emptyMessage, children }: DashboardRowsProps<T>) {
  const [selectedPage, setSelectedPage] = useState(1);
  const page = Math.min(selectedPage, Math.max(1, Math.ceil(items.length / PAGE_SIZE)));

  if (!items.length) return <DashboardEmptyMessage>{emptyMessage}</DashboardEmptyMessage>;

  const start = (page - 1) * PAGE_SIZE;

  return (
    <>
      {children(items.slice(start, start + PAGE_SIZE))}
      {items.length > PAGE_SIZE ? (
        <div className="mt-4">
          <Pagination page={page} pageSize={PAGE_SIZE} total={items.length} onPageChange={setSelectedPage} />
        </div>
      ) : null}
    </>
  );
}
