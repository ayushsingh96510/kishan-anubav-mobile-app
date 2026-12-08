import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/auth.store";
import {
  subscribeToSessionLogout,
  subscribeToTokenRefresh,
} from "@/shared/api";
import { socketService } from "@/shared/socket";
import { applyIncomingMessageToCaches } from "./messageCache";
import { messagingKeys } from "./messagingKeys";

/**
 * Manages the single authenticated Socket.IO connection at the `(private)` layout root.
 * Synchronizes incoming `message:new` events and active query history on reconnect.
 */
export function useMessagingSocket(): void {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const accessToken = useAuthStore((s) => s.accessToken);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const unsubscribeNewMessage = socketService.onNewMessage((payload) => {
      applyIncomingMessageToCaches(queryClient, payload);
    });

    const unsubscribeConnect = socketService.onConnect(() => {
      // Only refetch currently mounted messaging screens so idle screens incur zero extra traffic.
      void queryClient.invalidateQueries({
        queryKey: messagingKeys.conversations(),
        refetchType: "active",
      });
      void queryClient.invalidateQueries({
        queryKey: messagingKeys.threads(),
        refetchType: "active",
      });
    });

    const unsubscribeTokenRefresh = subscribeToTokenRefresh((nextAccessToken) => {
      socketService.updateToken(nextAccessToken);
    });

    const unsubscribeLogout = subscribeToSessionLogout(() => {
      socketService.disconnect();
      queryClient.removeQueries({ queryKey: messagingKeys.all });
    });

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        const previousAppState = appStateRef.current;
        appStateRef.current = nextAppState;

        if (nextAppState === "active" && previousAppState !== "active") {
          const authState = useAuthStore.getState();
          if (authState.isAuthenticated && authState.accessToken) {
            socketService.ensureConnected(authState.accessToken);
          }
        } else if (nextAppState === "background") {
          socketService.pauseForBackground();
        }
      }
    );

    return () => {
      appStateSubscription.remove();
      unsubscribeNewMessage();
      unsubscribeConnect();
      unsubscribeTokenRefresh();
      unsubscribeLogout();
      socketService.disconnect();
    };
  }, [queryClient]);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      socketService.disconnect();
      return;
    }

    if (AppState.currentState !== "background") {
      socketService.connect(accessToken);
    }
  }, [isAuthenticated, accessToken]);
}
