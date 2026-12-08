export const messagingKeys = {
  all: ["messages"] as const,
  conversations: () => [...messagingKeys.all, "conversations"] as const,
  threads: () => [...messagingKeys.all, "thread"] as const,
  thread: (conversationId: string) =>
    [...messagingKeys.threads(), conversationId] as const,
};
