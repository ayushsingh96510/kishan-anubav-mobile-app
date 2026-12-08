import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchConnections } from '../api/userProfile.api';
import type { ConnectionType } from '../types/userProfile.types';

export const CONNECTIONS_PAGE_SIZE = 20;

export function useConnections(userId: string, type: ConnectionType) {
  return useInfiniteQuery({
    queryKey: ['connections', userId, type],
    queryFn: ({ pageParam }) => fetchConnections(userId, type, pageParam, CONNECTIONS_PAGE_SIZE),
    initialPageParam: 1,
    enabled: !!userId,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.limit < lastPage.total ? lastPage.page + 1 : undefined,
  });
}
