import type { SocketNewMessagePayload } from "@/shared/socket";
import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type {
  ConversationItem,
  DirectMessage,
  MessagesCursorPage,
} from "../types/messages.types";
import { messagingKeys } from "./messagingKeys";

function parseTimestamp(isoDate: string | null | undefined): number {
  if (!isoDate) {
    return 0;
  }
  const ms = Date.parse(isoDate);
  return Number.isNaN(ms) ? 0 : ms;
}

function compareMessagesChronological(a: DirectMessage, b: DirectMessage): number {
  const diff = parseTimestamp(a.createdAt) - parseTimestamp(b.createdAt);
  if (diff !== 0) {
    return diff;
  }
  return a.id.localeCompare(b.id);
}

function sortConversationsByActivity(
  conversations: ConversationItem[]
): ConversationItem[] {
  return [...conversations].sort((a, b) => {
    const timeA = parseTimestamp(a.lastMessageAt ?? a.updatedAt);
    const timeB = parseTimestamp(b.lastMessageAt ?? b.updatedAt);
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    return b.id.localeCompare(a.id);
  });
}

/**
 * Inserts a persisted message into the newest page (`pages[0]`) of a thread cache
 * if no message with the same `id` already exists across any loaded page.
 */
export function upsertMessageIntoThreadPages(
  oldData: InfiniteData<MessagesCursorPage> | undefined,
  incomingMessage: DirectMessage
): InfiniteData<MessagesCursorPage> | undefined {
  if (!oldData || oldData.pages.length === 0) {
    return oldData;
  }

  const alreadyExists = oldData.pages.some((page) =>
    page.messages.some((msg) => msg.id === incomingMessage.id)
  );
  if (alreadyExists) {
    return oldData;
  }

  const [newestPage, ...olderPages] = oldData.pages;
  const updatedNewestMessages = [...newestPage.messages, incomingMessage].sort(
    compareMessagesChronological
  );

  return {
    ...oldData,
    pages: [
      {
        ...newestPage,
        messages: updatedNewestMessages,
      },
      ...olderPages,
    ],
  };
}

/**
 * Flattens descending-fetched pages (`pages[0]` newest -> `pages[n]` oldest) into
 * ascending chronological order (`[oldest ... newest]`), deduplicating by `message.id`.
 */
export function flattenThreadPagesChronological(
  pages: MessagesCursorPage[] | undefined
): DirectMessage[] {
  if (!pages || pages.length === 0) {
    return [];
  }

  const seenIds = new Set<string>();
  const chronological: DirectMessage[] = [];

  for (let i = pages.length - 1; i >= 0; i -= 1) {
    const page = pages[i];
    if (!page) {
      continue;
    }
    for (const msg of page.messages) {
      if (!seenIds.has(msg.id)) {
        seenIds.add(msg.id);
        chronological.push(msg);
      }
    }
  }

  return chronological;
}

export function updateConversationsListWithMessage(
  conversations: ConversationItem[] | undefined,
  payload: SocketNewMessagePayload
): { conversations: ConversationItem[] | undefined; found: boolean } {
  if (!conversations) {
    return { conversations, found: false };
  }

  const targetIndex = conversations.findIndex(
    (conv) => conv.id === payload.conversationId
  );
  if (targetIndex === -1) {
    return { conversations, found: false };
  }

  const current = conversations[targetIndex];
  if (current.lastMessage?.id === payload.message.id) {
    return { conversations, found: true };
  }

  const incomingMs = parseTimestamp(payload.message.createdAt);
  const currentLastMs = parseTimestamp(current.lastMessageAt);
  if (currentLastMs > incomingMs) {
    return { conversations, found: true };
  }

  const updated = conversations.map((conv, index) =>
    index === targetIndex
      ? {
          ...conv,
          lastMessage: payload.message,
          lastMessageAt: payload.message.createdAt,
          updatedAt: payload.message.createdAt,
        }
      : conv
  );

  return {
    conversations: sortConversationsByActivity(updated),
    found: true,
  };
}

export function upsertConversationIntoList(
  conversations: ConversationItem[] | undefined,
  conversation: ConversationItem
): ConversationItem[] | undefined {
  if (!conversations) {
    return undefined;
  }

  const exists = conversations.some((item) => item.id === conversation.id);
  const nextList = exists
    ? conversations.map((item) =>
        item.id === conversation.id ? conversation : item
      )
    : [conversation, ...conversations];

  return sortConversationsByActivity(nextList);
}

/**
 * Synchronizes both the open thread cache and the conversations list cache
 * from either a REST `POST` response or a Socket.IO `message:new` event.
 */
export function applyIncomingMessageToCaches(
  queryClient: QueryClient,
  payload: SocketNewMessagePayload
): void {
  queryClient.setQueryData<InfiniteData<MessagesCursorPage>>(
    messagingKeys.thread(payload.conversationId),
    (oldData) => upsertMessageIntoThreadPages(oldData, payload.message)
  );

  const conversationsKey = messagingKeys.conversations();
  const cachedConversations =
    queryClient.getQueryData<ConversationItem[]>(conversationsKey);

  if (!cachedConversations) {
    return;
  }

  let foundConversation = false;
  queryClient.setQueryData<ConversationItem[]>(conversationsKey, (oldList) => {
    const result = updateConversationsListWithMessage(oldList, payload);
    foundConversation = result.found;
    return result.conversations;
  });

  if (!foundConversation) {
    void queryClient.invalidateQueries({ queryKey: conversationsKey });
  }
}
