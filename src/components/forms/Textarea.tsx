import {
  fieldBorderClass,
  fieldFeedbackClassNames,
  fieldWrapperOrder,
} from '@/components/forms/fieldStyles';
import { cn } from '@/utils/cn';
import { Textarea as MantineTextarea } from '@mantine/core';
import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  return (
    <MantineTextarea
      {...props}
      id={id ?? props.name}
      label={label}
      description={error ? undefined : helperText}
      error={error}
      errorProps={{ role: 'alert' }}
      rows={rows}
      resize="vertical"
      inputWrapperOrder={fieldWrapperOrder}
      classNames={{
        ...fieldFeedbackClassNames,
        input: cn(
          'w-full rounded-xl border bg-input px-3 py-2.5 text-sm text-text placeholder:text-muted',
          fieldBorderClass(error),
          className,
        ),
      }}
    />
  );
}
