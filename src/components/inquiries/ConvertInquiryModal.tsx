import { Modal } from '@/components/ui/Modal';
import { TenantForm } from '@/components/tenants/TenantForm';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useHasPermission } from '@/hooks/useHasPermission';
import { Permission } from '@/constants/permissions';
import { propertyService } from '@/services/property/propertyService';
import { tenantService } from '@/services/tenant/tenantService';
import { APPLICANT_LABELS, type Inquiry } from '@/types/inquiry';
import { TENANT_GENDER_LABELS, type TenantFormValues } from '@/types/tenant';
import { emptyTenantForm } from '@/utils/tenantValidation';
import { useCallback } from 'react';

interface ConvertInquiryModalProps {
  open: boolean;
  inquiry: Inquiry | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: TenantFormValues) => Promise<void>;
}

export function ConvertInquiryModal({ open, inquiry, submitting, onClose, onSubmit }: ConvertInquiryModalProps) {
  const loadProperties = useCallback(() => open ? propertyService.getProperties() : Promise.resolve([]), [open]);
  const loadRooms = useCallback(() => open ? tenantService.getAllocationRooms() : Promise.resolve([]), [open]);
  const properties = useAsyncResource(loadProperties);
  const rooms = useAsyncResource(loadRooms);
  const canAssignRoom = useHasPermission(Permission.ROOM_ALLOCATE);
  const defaults = emptyTenantForm();
  const gender = inquiry?.gender as TenantFormValues['gender'] | undefined;
  return (
    <Modal open={open} title={inquiry ? `Convert · ${inquiry.fullName}` : 'Convert to tenant'}
      onClose={onClose} className="max-w-4xl">
      {inquiry ? <div className="space-y-4">
        <p className="typo-secondary">
          {inquiry.applicantType ? `${APPLICANT_LABELS[inquiry.applicantType]}. ` : ''}
          {inquiry.preferredMoveIn ? `Requested move-in: ${inquiry.preferredMoveIn}. ` : ''}
          Confirm the tenant details. Choose a room and bed only if you want to allocate them now.
        </p>
        {properties.error || rooms.error ? <button type="button" className="text-primary" onClick={() => {
          properties.reload();
          rooms.reload();
        }}>Unable to load inventory. Retry</button> : null}
        {properties.status === 'success' && rooms.status === 'success' ? (
          <TenantForm mode="create" fromInquiry properties={properties.data ?? []} rooms={rooms.data ?? []}
            tenants={[]} submitting={submitting} canAssignRoom={canAssignRoom} onSubmit={onSubmit} onCancel={onClose}
            initialValues={{ ...defaults, firstName: inquiry.firstName, lastName: inquiry.lastName,
              email: inquiry.email, phone: inquiry.phone, gender: gender && gender in TENANT_GENDER_LABELS ? gender : '',
              propertyId: properties.data?.some((property) => property.id === inquiry.propertyId) ? inquiry.propertyId : '',
              moveInDate: inquiry.preferredMoveIn ?? '', source: 'INQUIRY', inquiryId: inquiry.id }} />
        ) : !(properties.error || rooms.error) ? <p role="status">Loading inventory…</p> : null}
      </div> : null}
    </Modal>
  );
}
