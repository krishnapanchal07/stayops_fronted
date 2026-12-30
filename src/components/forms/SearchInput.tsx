import { TextInput } from '@/components/forms/TextInput';
import { cn } from '@/utils/cn';
import { Search } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  pill?: boolean;
  /** Visible heading above the box, for filter rows whose other fields have one. */
  label?: string;
}

export function SearchInput({ pill = false, className, ...props }: SearchInputProps) {
  return (
    <TextInput
      type="search"
      aria-label="Search"
      leftIcon={<Search aria-hidden="true" className="h-4 w-4" />}
      className={cn(pill && 'rounded-full', className)}
      {...props}
    />
  );
}
