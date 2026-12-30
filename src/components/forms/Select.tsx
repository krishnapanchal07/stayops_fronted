import { fieldBorderClass, fieldControlClass } from '@/components/forms/fieldStyles';
import type { SelectOption } from '@/types/ui';
import { cn } from '@/utils/cn';
import { Select as MantineSelect } from '@mantine/core';
import { ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';

/** Longer lists need scrolling, so they also get type-to-search. */
const SEARCH_ABOVE_OPTIONS = 7;

interface SelectProps {
  label?: string;
  'aria-label'?: string;
  name?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  rootClassName?: string;
  value: string;
  onChange: (value: string) => void;
}

export function Select({
  label,
  'aria-label': ariaLabel,
  name,
  error,
  helperText,
  options,
  placeholder,
  required,
  disabled,
  className,
  rootClassName,
  value,
  onChange,
}: SelectProps) {
  const control = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);
  const uniqueOptions = new Map<string, SelectOption>();
  if (placeholder) uniqueOptions.set('', { value: '', label: placeholder, disabled: true });
  for (const option of options) {
    if (!uniqueOptions.has(option.value)) uniqueOptions.set(option.value, option);
  }
  const selected = uniqueOptions.has(value) ? value : null;
  const searchable = uniqueOptions.size > SEARCH_ABOVE_OPTIONS;
  const validationError = error || (invalid && !selected && !disabled ? 'Select an option.' : undefined);

  return (
    <div className={cn('relative min-w-0', rootClassName)}>
      <MantineSelect
        ref={control}
        id={name}
        name={name}
        label={label}
        aria-label={ariaLabel ?? (label ? undefined : options[0]?.label)}
        aria-required={required}
        withAsterisk={required}
        disabled={disabled}
        description={validationError ? undefined : helperText}
        error={validationError}
        errorProps={{ role: 'alert' }}
        inputWrapperOrder={['label', 'input', 'description', 'error']}
        placeholder={placeholder ?? uniqueOptions.get('')?.label ?? 'Select an option'}
        data={[...uniqueOptions.values()]}
        value={selected}
        onChange={(next) => {
          setInvalid(false);
          onChange(next ?? '');
        }}
        allowDeselect={false}
        maxDropdownHeight={232}
        searchable={searchable}
        // Stay closed when a modal moves focus here; a click or typing opens the list.
        openOnFocus={false}
        selectFirstOptionOnChange={searchable}
        // The box shows the current choice, so select it to let typing replace it.
        onFocus={searchable ? (event) => event.currentTarget.select() : undefined}
        onClick={searchable ? (event) => event.currentTarget.select() : undefined}
        nothingFoundMessage={searchable ? 'No matches' : 'No options available'}
        comboboxProps={{ zIndex: 55, withinPortal: true, offset: 6 }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.hasAttribute('data-expanded')) {
            event.stopPropagation();
          }
        }}
        rightSection={<ChevronDown aria-hidden="true" className="h-4 w-4 text-muted" />}
        rightSectionWidth={40}
        classNames={{
          input: cn(fieldControlClass, fieldBorderClass(validationError), 'cursor-pointer pr-10', className),
          label: 'typo-label mb-1.5',
          description: 'typo-helper mt-1.5',
          error: 'typo-error mt-1.5',
          dropdown: 'rounded-xl border-border bg-surface text-text shadow-lg',
          option: 'stayops-select-option cursor-pointer',
        }}
        styles={{ option: { borderRadius: 4 } }}
      />
      {required && (
        // Mantine's readonly trigger cannot participate in HTML constraint validation.
        <input
          aria-hidden="true"
          tabIndex={-1}
          className="sr-only"
          required
          disabled={disabled}
          value={selected ?? ''}
          onChange={() => {}}
          onInvalid={(event) => {
            event.preventDefault();
            setInvalid(true);
            control.current?.focus();
          }}
        />
      )}
    </div>
  );
}
