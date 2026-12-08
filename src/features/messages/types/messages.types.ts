export interface ConversationParticipant {
  id: string;
  fullName: string | null;
  username: string | null;
  avatar: string | null;
  occupation: string | null;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  readAt: string | null;
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  participants: string[];
  participant: ConversationParticipant;
  lastMessage: DirectMessage | null;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MessagesCursorPage {
  messages: DirectMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface FetchMessagesParams {
  conversationId: string;
  cursor?: string | null;
  limit?: number;
}

export interface SendMessageInput {
  conversationId: string;
  text: string;
}

export interface ConversationsListApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    conversations: ConversationItem[];
  };
}

export interface CreateConversationApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    conversation: ConversationItem;
  };
}

export interface MessagesPageApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: MessagesCursorPage;
}

export interface SendMessageApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    message: DirectMessage;
  };
}
