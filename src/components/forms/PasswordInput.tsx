import {
  fieldBorderClass,
  fieldControlClass,
  fieldFeedbackClassNames,
  fieldWrapperOrder,
} from '@/components/forms/fieldStyles';
import { cn } from '@/utils/cn';
import { PasswordInput as MantinePasswordInput } from '@mantine/core';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type InputHTMLAttributes, type MouseEvent } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
}

function VisibilityIcon({ reveal }: { reveal: boolean }) {
  const Icon = reveal ? EyeOff : Eye;
  return <Icon aria-hidden="true" className="h-4 w-4" />;
}

export function PasswordInput({
  label = 'Password',
  error,
  helperText,
  id,
  className,
  autoComplete = 'current-password',
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <MantinePasswordInput
      {...props}
      id={id ?? props.name}
      label={label}
      autoComplete={autoComplete}
      description={error ? undefined : helperText}
      error={error}
      aria-invalid={error ? true : props['aria-invalid']}
      errorProps={{ role: 'alert' }}
      leftSection={<Lock aria-hidden="true" className="h-4 w-4" />}
      leftSectionWidth={40}
      leftSectionPointerEvents="none"
      rightSectionWidth={40}
      visible={visible}
      onVisibilityChange={setVisible}
      visibilityToggleFocusable
      visibilityToggleIcon={VisibilityIcon}
      visibilityToggleButtonProps={{
        'aria-label': visible ? 'Hide password' : 'Show password',
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          // Keyboard and pointer handling live in Mantine. An assistive click can arrive on its own.
          if (event.detail === 0) setVisible((current) => !current);
        },
      }}
      inputWrapperOrder={fieldWrapperOrder}
      classNames={{
        ...fieldFeedbackClassNames,
        input: cn(fieldControlClass, fieldBorderClass(error), !error && 'focus-within:border-primary'),
        innerInput: cn('text-sm placeholder:text-muted', className),
        section: 'text-muted',
      }}
    />
  );
}
