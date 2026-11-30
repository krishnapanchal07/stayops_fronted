import { useCallback, useState } from 'react';
import { useAsyncResource } from './useAsyncResource';
import { useDebouncedValue } from './useDebouncedValue';
import { financePage, type FinanceQuery } from '@/services/finance/api';

export function useFinanceTable<T>(kind: string, filters: FinanceQuery) {
  const [search, setSearch] = useState('');
  const query = useDebouncedValue(search, 300);
  const [sort, setSort] = useState({ id: 'createdAt', direction: 'desc' as 'asc' | 'desc' });
  const key = JSON.stringify({ ...filters, query, sortBy: sort.id, sortDirection: sort.direction });
  const [paging, setPaging] = useState({ key: '', page: 1 });
  const page = paging.key === key ? paging.page : 1;
  const loader = useCallback(
    async () => ({
      kind,
      page: await financePage<T>(kind, { ...JSON.parse(key), offset: (page - 1) * 20, limit: 20 }),
    }),
    [kind, key, page],
  );
  const resource = useAsyncResource(loader, { keepPreviousData: true, paused: search !== query });
  const current = resource.data?.kind === kind ? resource.data.page : null;
  return {
    ...resource,
    data: current,
    search,
    setSearch,
    tableProps: {
      isLoading: resource.status !== 'error' && !current,
      isRefreshing: Boolean(current) && resource.isRefreshing,
      searchable: false,
      serverPagination: {
        page: current ? Math.floor(current.offset / current.limit) + 1 : page,
        pageSize: 20,
        total: current?.total ?? 0,
        onPageChange: (next: number) => setPaging({ key, page: next }),
      },
      serverSorting: {
        ...sort,
        onSort: (id: string, direction: 'asc' | 'desc') => setSort({ id, direction }),
      },
    },
  };
}
