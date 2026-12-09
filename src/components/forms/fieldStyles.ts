import type { TextInputProps } from '@mantine/core';

export const fieldControlClass =
  'h-11 w-full rounded-xl border bg-input px-3 text-sm text-text placeholder:text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export const fieldFeedbackClassNames = {
  label: 'typo-label mb-1.5',
  description: 'typo-helper mt-1.5',
  error: 'typo-error mt-1.5',
};

export const fieldWrapperOrder: TextInputProps['inputWrapperOrder'] = [
  'label',
  'input',
  'description',
  'error',
];

export function fieldBorderClass(error?: string): string {
  return error ? 'border-danger' : 'border-border focus:border-primary';
}
