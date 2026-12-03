import { useAuthStore } from "@/features/auth/store/auth.store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOrGetConversation,
  fetchConversations,
} from "../api/messages.api";
import type { ConversationItem } from "../types/messages.types";
import { upsertConversationIntoList } from "./messageCache";
import { messagingKeys } from "./messagingKeys";

export function useConversations() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.user?.id);

  const query = useQuery({
    queryKey: messagingKeys.conversations(),
    queryFn: fetchConversations,
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 0,
  });

  return {
    conversations: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}

export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => createOrGetConversation(userId),
    onSuccess: (conversation) => {
      const conversationsKey = messagingKeys.conversations();
      const cached =
        queryClient.getQueryData<ConversationItem[]>(conversationsKey);

      if (cached) {
        queryClient.setQueryData<ConversationItem[]>(conversationsKey, (old) =>
          upsertConversationIntoList(old, conversation)
        );
      } else {
        void queryClient.invalidateQueries({
          queryKey: conversationsKey,
          refetchType: "active",
        });
      }
    },
  });
}
