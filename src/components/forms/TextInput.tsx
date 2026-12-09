import {
  fieldBorderClass,
  fieldControlClass,
  fieldFeedbackClassNames,
  fieldWrapperOrder,
} from '@/components/forms/fieldStyles';
import { cn } from '@/utils/cn';
import { TextInput as MantineTextInput } from '@mantine/core';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function TextInput({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  id,
  className,
  ...props
}: TextInputProps) {
  return (
    <MantineTextInput
      {...props}
      id={id ?? props.name}
      label={label}
      description={error ? undefined : helperText}
      error={error}
      errorProps={{ role: 'alert' }}
      leftSection={leftIcon}
      leftSectionWidth={40}
      leftSectionPointerEvents="none"
      rightSection={rightIcon}
      rightSectionWidth={40}
      rightSectionPointerEvents="all"
      inputWrapperOrder={fieldWrapperOrder}
      classNames={{
        ...fieldFeedbackClassNames,
        input: cn(
          fieldControlClass,
          fieldBorderClass(error),
          leftIcon ? 'pl-10' : undefined,
          rightIcon ? 'pr-10' : undefined,
          className,
        ),
        section: 'text-muted',
      }}
    />
  );
}
