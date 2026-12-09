import { TextInput } from '@/components/forms/TextInput';
import { cn } from '@/utils/cn';
import type { ComponentProps } from 'react';

type DateInputProps = Omit<ComponentProps<typeof TextInput>, 'type' | 'leftIcon' | 'rightIcon'>;

export function DateInput({ className, onClick, ...props }: DateInputProps) {
  return (
    <TextInput
      {...props}
      type="date"
      className={cn(!props.disabled && !props.readOnly && 'cursor-pointer', className)}
      onClick={(event) => {
        onClick?.(event);
        const input = event.currentTarget;
        if (event.defaultPrevented || input.disabled || input.readOnly || !input.showPicker) return;
        try {
          input.showPicker();
        } catch (error) {
          // Embedded browsers may block programmatic opening. Keep the native indicator available.
          if (!(error instanceof DOMException)) throw error;
        }
      }}
    />
  );
}
