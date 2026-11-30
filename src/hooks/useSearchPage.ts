import { useState } from 'react';

export function useSearchPage(query: string) {
  const [selection, setSelection] = useState({ query, page: 1 });
  const current = selection.query === query;
  if (!current) setSelection({ query, page: 1 });
  return [current ? selection.page : 1, (page: number) => setSelection({ query, page })] as const;
}
