import { envConfig } from "@/config";
import {
  clearAuthenticatedSession,
  refreshAccessToken,
} from "@/shared/api/axios";
import { io, type Socket } from "socket.io-client";

export interface SocketMessagePayload {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  readAt: string | null;
  createdAt: string;
}

export interface SocketNewMessagePayload {
  conversationId: string;
  message: SocketMessagePayload;
}

interface ServerToClientEvents {
  "message:new": (payload: SocketNewMessagePayload) => void;
}

interface ClientToServerEvents {}

type TypedClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export type SocketAuthErrorCode =
  | "TOKEN_EXPIRED"
  | "ACCOUNT_INACTIVE"
  | "UNAUTHORIZED";

type SocketConnectError = Error & {
  data?: {
    code?: SocketAuthErrorCode;
  };
};

export interface SocketServiceDeps {
  refreshAccessToken: () => Promise<string | null>;
  clearAuthenticatedSession: () => Promise<void>;
  baseUrl?: string;
}

/**
 * Extracts protocol + host + port so Socket.IO connects to the default `/` namespace
 * instead of interpreting `/api/v1` from `nodeApiBaseUrl` as a custom namespace.
 */
export function resolveSocketBaseUrl(apiBaseUrl: string): string {
  const trimmed = apiBaseUrl.trim();
  if (!trimmed) {
    return trimmed;
  }

  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/api(?:\/v\d+)?\/?$/i, "").replace(/\/+$/, "");
  }
}

export class SocketService {
  private socket: TypedClientSocket | null = null;
  private currentToken: string | null = null;
  private currentBaseUrl: string | null = null;
  private isRefreshingAuth = false;
  private authRefreshFailureCount = 0;

  private readonly newMessageListeners = new Set<
    (payload: SocketNewMessagePayload) => void
  >();
  private readonly connectListeners = new Set<() => void>();
  private readonly disconnectListeners = new Set<(reason: string) => void>();
  private readonly connectErrorListeners = new Set<(error: Error) => void>();

  private readonly deps: SocketServiceDeps;

  constructor(deps?: Partial<SocketServiceDeps>) {
    this.deps = {
      refreshAccessToken: deps?.refreshAccessToken ?? refreshAccessToken,
      clearAuthenticatedSession:
        deps?.clearAuthenticatedSession ?? clearAuthenticatedSession,
      baseUrl: deps?.baseUrl,
    };
  }

  isConnected(): boolean {
    return Boolean(this.socket?.connected);
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  connect(token: string, baseUrlOverride?: string): void {
    const trimmedToken = token.trim();
    if (!trimmedToken) {
      return;
    }

    const targetBaseUrl = resolveSocketBaseUrl(
      baseUrlOverride ?? this.deps.baseUrl ?? envConfig.nodeApiBaseUrl
    );

    if (!targetBaseUrl) {
      return;
    }

    if (this.socket && this.currentBaseUrl === targetBaseUrl) {
      if (this.currentToken !== trimmedToken) {
        this.updateToken(trimmedToken);
        return;
      }

      if (!this.socket.connected && !this.socket.active) {
        this.socket.connect();
      }
      return;
    }

    if (this.socket) {
      this.disconnect();
    }

    this.currentToken = trimmedToken;
    this.currentBaseUrl = targetBaseUrl;
    this.authRefreshFailureCount = 0;
    this.isRefreshingAuth = false;

    const client: TypedClientSocket = io(targetBaseUrl, {
      autoConnect: false,
      transports: ["websocket", "polling"],
      auth: { token: trimmedToken },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 15000,
      randomizationFactor: 0.5,
    });

    this.attachSocketHandlers(client);
    this.socket = client;
    client.connect();
  }

  updateToken(token: string): void {
    const trimmedToken = token.trim();
    if (!trimmedToken) {
      this.disconnect();
      return;
    }

    if (!this.socket) {
      this.connect(trimmedToken);
      return;
    }

    const tokenChanged = this.currentToken !== trimmedToken;
    this.currentToken = trimmedToken;
    this.socket.auth = { token: trimmedToken };

    if (tokenChanged) {
      if (this.socket.connected) {
        // Force a fresh handshake so the backend validates and binds the refreshed JWT.
        this.socket.disconnect().connect();
        return;
      }
    }

    if (!this.socket.connected && !this.socket.active) {
      this.socket.connect();
    }
  }

  ensureConnected(token?: string | null): void {
    if (token?.trim()) {
      this.connect(token);
      return;
    }

    if (this.socket && this.currentToken && !this.socket.connected && !this.socket.active) {
      this.socket.connect();
    }
  }

  pauseForBackground(): void {
    if (this.socket && (this.socket.connected || this.socket.active)) {
      this.socket.disconnect();
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    this.currentToken = null;
    this.currentBaseUrl = null;
    this.isRefreshingAuth = false;
    this.authRefreshFailureCount = 0;
  }

  onNewMessage(listener: (payload: SocketNewMessagePayload) => void): () => void {
    this.newMessageListeners.add(listener);
    return () => {
      this.newMessageListeners.delete(listener);
    };
  }

  onConnect(listener: () => void): () => void {
    this.connectListeners.add(listener);
    return () => {
      this.connectListeners.delete(listener);
    };
  }

  onDisconnect(listener: (reason: string) => void): () => void {
    this.disconnectListeners.add(listener);
    return () => {
      this.disconnectListeners.delete(listener);
    };
  }

  onConnectError(listener: (error: Error) => void): () => void {
    this.connectErrorListeners.add(listener);
    return () => {
      this.connectErrorListeners.delete(listener);
    };
  }

  private attachSocketHandlers(client: TypedClientSocket): void {
    client.on("connect", () => {
      // Only reset the auth retry breaker once the server accepts a handshake.
      this.authRefreshFailureCount = 0;
      this.isRefreshingAuth = false;
      this.connectListeners.forEach((listener) => listener());
    });

    client.on("disconnect", (reason) => {
      this.disconnectListeners.forEach((listener) => listener(reason));
    });

    client.on("message:new", (payload) => {
      this.newMessageListeners.forEach((listener) => listener(payload));
    });

    client.on("connect_error", (error: SocketConnectError) => {
      this.connectErrorListeners.forEach((listener) => listener(error));
      void this.handleConnectError(client, error);
    });
  }

  private async handleConnectError(
    client: TypedClientSocket,
    error: SocketConnectError
  ): Promise<void> {
    if (this.socket !== client) {
      return;
    }

    const code = error.data?.code;
    if (!code) {
      return;
    }

    if (code === "ACCOUNT_INACTIVE" || code === "UNAUTHORIZED") {
      this.disconnect();
      await this.deps.clearAuthenticatedSession();
      return;
    }

    if (code === "TOKEN_EXPIRED") {
      if (this.isRefreshingAuth) {
        return;
      }

      if (this.authRefreshFailureCount >= 1) {
        this.disconnect();
        await this.deps.clearAuthenticatedSession();
        return;
      }

      this.isRefreshingAuth = true;
      this.authRefreshFailureCount += 1;
      client.disconnect();

      try {
        const nextToken = await this.deps.refreshAccessToken();
        if (nextToken && this.socket === client) {
          this.updateToken(nextToken);
        }
      } finally {
        this.isRefreshingAuth = false;
      }
    }
  }
}

export const socketService = new SocketService();
