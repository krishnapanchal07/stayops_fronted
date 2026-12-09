import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/common/Avatar';
import { useToast } from '@/hooks/useToast';
import { createTenantProfilePreview, revokeTenantProfilePreview, validateTenantProfileImage } from '@/utils/tenantImages';
import { FileButton } from '@mantine/core';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef } from 'react';

interface TenantProfileImageFieldProps {
  name: string;
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}

export function TenantProfileImageField({ name, value, onChange, disabled = false }: TenantProfileImageFieldProps) {
  const toast = useToast();
  const resetFileInput = useRef<() => void>(null);

  const handleFile = (file: File | null) => {
    resetFileInput.current?.();
    if (!file) return;
    const error = validateTenantProfileImage(file);
    if (error) {
      toast('error', 'Unable to use this image.', error);
      return;
    }
    revokeTenantProfilePreview(value);
    onChange(createTenantProfilePreview(file));
    toast('success', 'Profile image added.');
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar src={value || undefined} name={name || 'Tenant'} size="lg" />
      <div className="flex flex-wrap gap-2">
        <FileButton
          resetRef={resetFileInput}
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          disabled={disabled}
          inputProps={{ disabled }}
          onChange={handleFile}
        >
          {(triggerProps) => (
            <Button
              {...triggerProps}
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<ImagePlus className="h-4 w-4" />}
              disabled={disabled}
            >
              Add Photo
            </Button>
          )}
        </FileButton>
        {value ? (
          <Button
            type="button"
            size="sm"
            variant="danger"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => {
              revokeTenantProfilePreview(value);
              onChange('');
            }}
            disabled={disabled}
          >
            Remove
          </Button>
        ) : null}
      </div>
    </div>
  );
}
