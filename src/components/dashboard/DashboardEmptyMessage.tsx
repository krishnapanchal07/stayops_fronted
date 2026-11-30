import type { ReactNode } from 'react';

export function DashboardEmptyMessage({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-background px-4 py-6 text-center text-sm text-muted">{children}</p>;
}
