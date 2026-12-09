import { cn } from '@/utils/cn';
import { Checkbox as MantineCheckbox } from '@mantine/core';
import type { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const checkboxId = id ?? props.name ?? label;

  return (
    <MantineCheckbox
      {...props}
      id={checkboxId}
      label={label}
      size="xs"
      color="var(--color-primary)"
      classNames={{
        root: 'inline-flex items-center text-sm text-text',
        input: cn('rounded border-border focus-visible:outline-offset-2', className),
        label: 'pl-2 text-sm',
      }}
    />
  );
}
