import { getNavigationForRole } from '@/constants/navigation';
import type { Permission } from '@/constants/permissions';
import type { RoleCode } from '@/constants/roles';
import { getHomePath, PATHS, propertyDetailPath } from '@/routes/paths';
import type { BreadcrumbItem } from '@/types/ui';
import { getProfilePath } from '@/utils/profilePath';
import { matchPath } from 'react-router-dom';

const detailLabels: Record<string, string> = {
  properties: 'Property details',
  rooms: 'Room details',
  tenants: 'Tenant details',
  inquiries: 'Inquiry details',
  staff: 'Staff details',
  complaints: 'Complaint details',
  maintenance: 'Task details',
  tasks: 'Task details',
  payments: 'Payment details',
  invoices: 'Invoice details',
  expenses: 'Expense details',
  'find-room': 'Room details',
};

export function dashboardBreadcrumbs(pathname: string, role: RoleCode, permissions: Permission[]): BreadcrumbItem[] {
  const dashboardPath = getHomePath(role);
  if (matchPath(dashboardPath, pathname)) return [];

  const crumbs: BreadcrumbItem[] = [{ label: 'Dashboard', href: dashboardPath }];
  if (matchPath(getProfilePath(role), pathname)) return [...crumbs, { label: 'My Profile' }];

  const entries = getNavigationForRole(role, permissions).flatMap((group) => group.items);
  const current = entries.find((item) => matchPath(item.path, pathname));
  if (current) return [...crumbs, { label: current.label }];

  const parent = entries.find((item) => detailLabels[item.id] && matchPath({ path: item.path, end: false }, pathname));
  if (!parent) return [];

  crumbs.push({ label: parent.label, href: parent.path });
  const building = matchPath(PATHS.admin.buildingDetail, pathname);
  if (building?.params.propertyId) {
    return [...crumbs, { label: 'Property details', href: propertyDetailPath(building.params.propertyId) },
      { label: 'Building details' }];
  }
  if (matchPath(PATHS.tenant.invoiceDetail, pathname)) return [...crumbs, { label: 'Invoice details' }];
  if (matchPath(PATHS.tenant.paymentDetail, pathname)) return [...crumbs, { label: 'Receipt details' }];
  return [...crumbs, { label: detailLabels[parent.id] }];
}
