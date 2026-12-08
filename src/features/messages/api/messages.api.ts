import { endPoints, nodeApi } from "@/shared/api";
import type {
  ConversationItem,
  ConversationsListApiResponse,
  CreateConversationApiResponse,
  DirectMessage,
  FetchMessagesParams,
  MessagesCursorPage,
  MessagesPageApiResponse,
  SendMessageApiResponse,
  SendMessageInput,
} from "../types/messages.types";

export async function fetchConversations(): Promise<ConversationItem[]> {
  const { url, method } = endPoints.CONVERSATIONS.LIST;
  const response = await nodeApi.request<ConversationsListApiResponse>({
    url,
    method,
  });

  const body = response as unknown as ConversationsListApiResponse;
  return body.data.conversations ?? [];
}

export async function createOrGetConversation(
  userId: string
): Promise<ConversationItem> {
  const { url, method } = endPoints.CONVERSATIONS.CREATE;
  const response = await nodeApi.request<CreateConversationApiResponse>({
    url,
    method,
    data: { userId },
  });

  const body = response as unknown as CreateConversationApiResponse;
  return body.data.conversation;
}

export async function fetchConversationMessages({
  conversationId,
  cursor,
  limit = 30,
}: FetchMessagesParams): Promise<MessagesCursorPage> {
  const { url, method } = endPoints.CONVERSATIONS.MESSAGES;
  const apiUrl = url.replace(":id", conversationId);

  const response = await nodeApi.request<MessagesPageApiResponse>({
    url: apiUrl,
    method,
    params: {
      cursor: cursor ?? undefined,
      limit,
    },
  });

  const body = response as unknown as MessagesPageApiResponse;
  return body.data;
}

export async function sendDirectMessage({
  conversationId,
  text,
}: SendMessageInput): Promise<DirectMessage> {
  const { url, method } = endPoints.CONVERSATIONS.SEND;
  const apiUrl = url.replace(":id", conversationId);

  const response = await nodeApi.request<SendMessageApiResponse>({
    url: apiUrl,
    method,
    data: { text },
  });

  const body = response as unknown as SendMessageApiResponse;
  return body.data.message;
}
