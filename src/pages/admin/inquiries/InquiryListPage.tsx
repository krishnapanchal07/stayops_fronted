import { invitationMessage } from '@/types/accountInvitation';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusPill } from '@/components/dashboard/StatusPill';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Select } from '@/components/forms/Select';
import { SearchInput } from '@/components/forms/SearchInput';
import { ConvertInquiryModal } from '@/components/inquiries/ConvertInquiryModal';
import { InquiryStatusModal } from '@/components/inquiries/InquiryStatusModal';
import { DataTable } from '@/components/tables/DataTable';
import { Dropdown } from '@/components/common/Dropdown';
import { IconButton } from '@/components/ui/IconButton';
import { Permission } from '@/constants/permissions';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useFinanceTable } from '@/hooks/useFinanceTable';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useToast } from '@/hooks/useToast';
import { inquiryDetailPath, PATHS, wardenInquiryDetailPath } from '@/routes/paths';
import { inquiryService } from '@/services/inquiry/inquiryService';
import { propertyService } from '@/services/property/propertyService';
import { APPLICANT_LABELS, INQUIRY_STATUS_LABELS, InquiryStatus, type Inquiry, type InquiryFilters } from '@/types/inquiry';
import type { DataTableColumn } from '@/types/ui';
import { formatPhone, formatShortDate } from '@/utils/format';
import { allowedInquiryTransitions, emptyInquiryFilters } from '@/utils/inquiryStats';
import { MoreHorizontal } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export function InquiryListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const user = useCurrentUser();
  const isWarden = location.pathname.startsWith('/warden');
  const canManage = useHasPermission(Permission.INQUIRY_MANAGE);
  const canConvert = useHasPermission(Permission.TENANT_CREATE);
  const homeHref = isWarden ? PATHS.warden.dashboard : PATHS.admin.dashboard;
  const detailPath = isWarden ? wardenInquiryDetailPath : inquiryDetailPath;

  const propertyIds = isWarden ? user?.propertyIds : undefined;

  const propertiesLoader = useCallback(async () => {
    const properties = await propertyService.getProperties();
    if (!propertyIds?.length) return properties;
    return properties.filter((property) => propertyIds.includes(property.id));
  }, [propertyIds]);
  const { data: properties } = useAsyncResource(propertiesLoader);
  const { data: locations } = useAsyncResource(inquiryService.getPublicLocations);
  const summaryResource = useAsyncResource(inquiryService.getInquirySummary);

  const [filters, setFilters] = useState<InquiryFilters>(emptyInquiryFilters());
  const table = useFinanceTable<Inquiry>('/inquiries', { ...filters });
  const { status, error } = table;
  const reload = () => { table.reload(); summaryResource.reload(); };
  const [statusTarget, setStatusTarget] = useState<Inquiry | null>(null);
  const [statusSaving, setStatusSaving] = useState(false);
  const [convertTarget, setConvertTarget] = useState<Inquiry | null>(null);
  const [convertSaving, setConvertSaving] = useState(false);

  const summary = summaryResource.data;


  const columns: DataTableColumn<Inquiry>[] = [
    {
      id: 'fullName',
      header: 'Inquirer',
      accessor: 'fullName',
      sortable: true,
      render: (row) => <span className="font-semibold text-text">{row.fullName}</span>,
    },
    {
      id: 'email',
      header: 'Email',
      accessor: 'email',
      sortable: true,
    },
    { id: 'property', header: 'Preferred location / PG', accessor: 'propertyName', sortable: true,
      render: (row) => [row.preferredCity, row.propertyId && row.propertyName].filter(Boolean).join(' · ') || '—' },
    {
      id: 'phone',
      header: 'Phone',
      accessor: 'phone',
      className: 'min-w-36 whitespace-nowrap',
      render: (row) => row.phone ? formatPhone(row.phone) : '—',
    },
    {
      id: 'applicantType',
      header: 'Applicant type',
      accessor: 'applicantType',
      sortable: true,
      render: (row) => row.applicantType ? APPLICANT_LABELS[row.applicantType] : '—',
    },
    {
      id: 'createdAt',
      header: 'Submitted',
      accessor: 'createdAt',
      sortable: true,
      className: 'w-px whitespace-nowrap',
      render: (row) => formatShortDate(row.createdAt),
    },
    {
      id: 'status',
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (row) => <StatusPill value={INQUIRY_STATUS_LABELS[row.status]} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      render: (row) => (
        <Dropdown
          align="right"
          trigger={
            <IconButton label={`Actions for ${row.fullName}`} variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </IconButton>
          }
          items={[
            { id: 'view', label: 'View', onSelect: () => navigate(detailPath(row.id)) },
            ...(canManage && allowedInquiryTransitions(row.status).length > 0
              ? [{ id: 'status', label: 'Change Status', onSelect: () => setStatusTarget(row) }]
              : []),
            ...(canConvert && (row.kind === 'ROOM' || row.applicantType === 'STUDENT' || row.applicantType === 'WORKING_PROFESSIONAL') && row.status === InquiryStatus.APPROVED
              ? [{ id: 'convert', label: 'Convert to Tenant', onSelect: () => setConvertTarget(row) }]
              : []),
          ]}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Inquiries"
        description="Review accommodation and staff inquiries."
        breadcrumbs={[{ label: 'Home', href: homeHref }, { label: 'Inquiries' }]}
      />

      {status === 'error' ? (
        <ErrorState description={error ?? 'Unable to load inquiries.'} onRetry={reload} />
      ) : null}

        <div className="space-y-5">
          {summary ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard metric={{ id: 'submitted', label: 'Submitted', value: String(summary.submitted), tone: 'warning' }} />
            <StatCard metric={{ id: 'pipeline', label: 'In Review', value: String(summary.contacted + summary.shortlisted), tone: 'info' }} />
            <StatCard metric={{ id: 'approved', label: 'Approved', value: String(summary.approved), tone: 'primary' }} />
            <StatCard metric={{ id: 'converted', label: 'Converted', value: String(summary.converted), tone: 'success' }} />
          </div> : null}

          <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2">
            <Select
              label="Property"
              name="propertyId"
              value={filters.propertyId}
              options={[
                { value: '', label: 'All properties' },
                ...(properties ?? []).map((property) => ({ value: property.id, label: property.name })),
              ]}
              onChange={(selectedValue) => setFilters((current) => ({ ...current, propertyId: selectedValue }))}
            />
            <Select
              label="Status"
              name="status"
              value={filters.status}
              options={[
                { value: '', label: 'All statuses' },
                ...Object.values(InquiryStatus).map((value) => ({ value, label: INQUIRY_STATUS_LABELS[value] })),
              ]}
              onChange={(selectedValue) =>
                setFilters((current) => ({ ...current, status: selectedValue as InquiryFilters['status'] }))
              }
            />
            <Select label="Applicant type" name="applicantType" value={filters.applicantType ?? ''}
              options={[{ value: '', label: 'All applicant types' }, ...Object.entries(APPLICANT_LABELS).map(([value, label]) => ({ value, label }))]}
              onChange={(selectedValue) => setFilters((current) => ({ ...current, applicantType: selectedValue }))} />
            <Select label="Preferred location" name="preferredCity" value={filters.preferredCity ?? ''}
              options={[{ value: '', label: 'All locations' }, ...(locations ?? []).map((name) => ({ value: name, label: name }))]}
              onChange={(selectedValue) => setFilters((current) => ({ ...current, preferredCity: selectedValue }))} />
            <SearchInput aria-label="Search inquiries" placeholder="Search name, email or phone" value={table.search}
              onChange={(event) => table.setSearch(event.target.value)} />
          </div>

          {(status !== 'error' || table.data) ? (
            <DataTable
              columns={columns}
              data={table.data?.items ?? []}
              rowKey={(row) => row.id}
              {...table.tableProps}
            />
          ) : null}
        </div>

      <InquiryStatusModal
        key={statusTarget ? `${statusTarget.id}-${statusTarget.status}` : 'status-closed'}
        open={Boolean(statusTarget)}
        inquiry={statusTarget}
        submitting={statusSaving}
        onClose={() => setStatusTarget(null)}
        onSubmit={async (nextStatus, note) => {
          if (!statusTarget) return;
          setStatusSaving(true);
          try {
            await inquiryService.changeInquiryStatus(statusTarget.id, nextStatus, user?.name ?? 'StayOps Admin', note, propertyIds);
            toast('success', 'Inquiry updated', `Status is now ${INQUIRY_STATUS_LABELS[nextStatus]}.`);
            setStatusTarget(null);
            reload();
          } catch (cause) {
            toast('error', 'Unable to update inquiry', cause instanceof Error ? cause.message : 'Please try again.');
          } finally {
            setStatusSaving(false);
          }
        }}
      />

      <ConvertInquiryModal
        key={convertTarget?.id ?? 'convert-closed'}
        open={Boolean(convertTarget)}
        inquiry={convertTarget}
        submitting={convertSaving}
        onClose={() => setConvertTarget(null)}
        onSubmit={async (tenant) => {
          if (!convertTarget) return;
          setConvertSaving(true);
          try {
            const result = await inquiryService.convertInquiryToTenant(
              convertTarget.id,
              {
                tenant,
                actor: user?.name ?? 'StayOps Admin',
              },
              propertyIds,
            );
            toast('success', 'Tenant created', invitationMessage(result.tenant.invitationStatus));
            setConvertTarget(null);
            reload();
            navigate(isWarden ? `/warden/tenants/${result.tenant.id}` : `/admin/tenants/${result.tenant.id}`);
          } catch (cause) {
            toast('error', 'Unable to convert inquiry', cause instanceof Error ? cause.message : 'Please try again.');
          } finally {
            setConvertSaving(false);
          }
        }}
      />
    </div>
  );
}
