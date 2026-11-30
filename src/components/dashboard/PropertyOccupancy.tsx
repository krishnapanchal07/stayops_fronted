import { Card, CardHeader } from '@/components/common/Card';
import { DashboardRows } from '@/components/dashboard/DashboardRows';
import type { PropertyOccupancy as PropertyOccupancyRow } from '@/types/dashboard';

interface PropertyOccupancyProps {
  items: PropertyOccupancyRow[];
}

export function PropertyOccupancy({ items }: PropertyOccupancyProps) {
  return (
    <Card>
      <CardHeader title="Occupancy by Property" />
      <DashboardRows items={items} emptyMessage="No properties available to show occupancy.">
        {(rows) => (
          <ul className="space-y-4">
            {rows.map((item) => {
              const percent = item.total ? Math.round((item.occupied / item.total) * 100) : null;
              return (
                <li key={item.id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-text">{item.name}</span>
                    <span className="typo-muted shrink-0">
                      {percent === null ? 'No beds configured' : `${item.occupied}/${item.total} · ${percent}%`}
                    </span>
                  </div>
                  {percent === null ? null : (
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary-soft">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </DashboardRows>
    </Card>
  );
}
