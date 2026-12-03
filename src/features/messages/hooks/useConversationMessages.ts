import { useCallback, useMemo } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchConversationMessages,
  sendDirectMessage,
} from "../api/messages.api";
import type { DirectMessage } from "../types/messages.types";
import {
  applyIncomingMessageToCaches,
  flattenThreadPagesChronological,
} from "./messageCache";
import { messagingKeys } from "./messagingKeys";

export const MESSAGES_PAGE_SIZE = 30;

interface UseConversationMessagesReturn {
  messages: DirectMessage[];
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
}

export function useConversationMessages(
  conversationId: string,
  limit = MESSAGES_PAGE_SIZE
): UseConversationMessagesReturn {
  const query = useInfiniteQuery({
    queryKey: messagingKeys.thread(conversationId),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      fetchConversationMessages({
        conversationId,
        cursor: pageParam,
        limit,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined,
    enabled: Boolean(conversationId),
    staleTime: 0,
  });

  const messages = useMemo(
    () => flattenThreadPagesChronological(query.data?.pages),
    [query.data]
  );

  const refresh = useCallback(async () => {
    await query.refetch();
  }, [query]);

  const loadMore = useCallback(async () => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      await query.fetchNextPage();
    }
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  return {
    messages,
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isLoadingMore: query.isFetchingNextPage,
    hasMore: Boolean(query.hasNextPage),
    error: query.error?.message ?? null,
    refresh,
    loadMore,
  };
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => sendDirectMessage({ conversationId, text }),
    onSuccess: (persistedMessage) => {
      applyIncomingMessageToCaches(queryClient, {
        conversationId,
        message: persistedMessage,
      });
    },
  });
}
