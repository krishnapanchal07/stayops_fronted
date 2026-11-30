import { Card, CardHeader } from '@/components/common/Card';
import { DashboardRows } from '@/components/dashboard/DashboardRows';
import type { ActivityItem } from '@/types/dashboard';
import type { ReactNode } from 'react';

interface ActivityListProps {
  title: string;
  items: ActivityItem[];
  action?: ReactNode;
  emptyTitle?: string;
}

export function ActivityList({ title, items, action, emptyTitle }: ActivityListProps) {
  return (
    <Card>
      <CardHeader title={title} action={action} />
      <DashboardRows items={items} emptyMessage={emptyTitle ?? 'No activity to show yet.'}>
        {(rows) => (
          <ul className="space-y-4">
            {rows.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0 wrap-break-word">
                  <p className="text-sm font-semibold text-text">{item.title}</p>
                  <p className="typo-helper mt-0.5">{item.detail}</p>
                </div>
                <span className="typo-muted shrink-0">{item.time}</span>
              </li>
            ))}
          </ul>
        )}
      </DashboardRows>
    </Card>
  );
}
