import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { router, useLocalSearchParams } from "expo-router";
import { AlertTriangle, MessageCircle } from "lucide-react-native";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatHeader from "../components/ChatHeader";
import MessageBubble from "../components/MessageBubble";
import MessageComposer from "../components/MessageComposer";
import {
  useConversationMessages,
  useSendMessage,
} from "../hooks/useConversationMessages";
import { useConversations } from "../hooks/useConversations";
import type { DirectMessage } from "../types/messages.types";

const theme = Colors.light;

function readParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default function ChatScreen() {
  const { t } = useTranslation("messages");
  const currentUserId = useAuthStore((s) => s.user?.id ?? "");
  const params = useLocalSearchParams<{
    id?: string | string[];
    name?: string | string[];
    username?: string | string[];
    avatar?: string | string[];
  }>();

  const conversationId = readParam(params.id);
  const { conversations } = useConversations();
  const matchedConversation = useMemo(
    () => conversations.find((c) => c.id === conversationId),
    [conversations, conversationId]
  );

  const peerName =
    readParam(params.name) ||
    matchedConversation?.participant.fullName?.trim() ||
    matchedConversation?.participant.username?.trim() ||
    t("farmerFallback");
  const peerUsername =
    readParam(params.username) || matchedConversation?.participant.username;
  const peerAvatar =
    readParam(params.avatar) || matchedConversation?.participant.avatar;

  const {
    messages,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    refresh,
    loadMore,
  } = useConversationMessages(conversationId);

  const sendMutation = useSendMessage(conversationId);
  const [inputText, setInputText] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);

  // Reverse ascending chronological messages for inverted FlatList (index 0 = bottom).
  const invertedMessages = useMemo(
    () => [...messages].reverse(),
    [messages]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(private)/(stack)/conversations");
  }, []);

  const handleInputChange = useCallback((text: string) => {
    setInputText(text);
    setSendError(null);
  }, []);

  const handleSend = useCallback(async () => {
    const trimmed = inputText.trim();
    if (!trimmed || !conversationId || sendMutation.isPending) {
      return;
    }

    setSendError(null);
    setInputText("");

    try {
      await sendMutation.mutateAsync(trimmed);
    } catch (err) {
      setInputText((prev) => (prev.trim() ? prev : trimmed));
      const message =
        err instanceof Error && err.message ? err.message : t("sendFailed");
      setSendError(message);
    }
  }, [inputText, conversationId, sendMutation, t]);

  const renderOlderFooter = () => {
    if (isLoadingMore) {
      return (
        <View style={styles.olderLoaderContainer}>
          <ActivityIndicator size="small" color={theme.primary} />
          <Text style={styles.olderLoaderText}>{t("loadingOlder")}</Text>
        </View>
      );
    }

    if (!hasMore) {
      return null;
    }

    return (
      <View style={styles.olderButtonContainer}>
        <Pressable
          onPress={() => void loadMore()}
          style={({ pressed }) => [
            styles.olderButton,
            pressed && styles.olderButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("loadOlder")}
        >
          <Text style={styles.olderButtonLabel}>{t("loadOlder")}</Text>
        </Pressable>
      </View>
    );
  };

  const renderBody = () => {
    if (isLoading && messages.length === 0) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.stateMessage}>{t("loadingMessages")}</Text>
        </View>
      );
    }

    if (error && messages.length === 0) {
      return (
        <View style={styles.centerState}>
          <AlertTriangle size={44} color={theme.error} strokeWidth={1.5} />
          <Text style={styles.stateTitle}>{t("threadErrorTitle")}</Text>
          <Text style={styles.stateMessage}>{error}</Text>
          <Pressable
            onPress={() => void refresh()}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.retryButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t("retry")}
          >
            <Text style={styles.retryLabel}>{t("retry")}</Text>
          </Pressable>
        </View>
      );
    }

    if (messages.length === 0) {
      return (
        <View style={styles.centerState}>
          <View style={styles.emptyIconCircle}>
            <MessageCircle size={32} color={theme.primary} strokeWidth={1.8} />
          </View>
          <Text style={styles.stateMessage}>{t("noMessagesYet")}</Text>
        </View>
      );
    }

    return (
      <FlatList<DirectMessage>
        data={invertedMessages}
        inverted
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isOwnMessage={item.senderId === currentUserId}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={() => void loadMore()}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderOlderFooter}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ChatHeader
          name={peerName}
          username={peerUsername}
          avatar={peerAvatar}
          onBack={handleBack}
        />

        <View style={styles.messagesContainer}>{renderBody()}</View>

        <MessageComposer
          value={inputText}
          onChangeText={handleInputChange}
          onSend={() => void handleSend()}
          isSending={sendMutation.isPending}
          errorMessage={sendError}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  flex: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: theme.background,
  },
  listContent: {
    paddingVertical: Spacing.sm,
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: theme.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  stateTitle: {
    color: theme.text,
    fontSize: Typography.h3.fontSize,
    fontFamily: Typography.h3.fontFamily,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: Typography.h3.lineHeight,
  },
  stateMessage: {
    color: theme.textSecondary,
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    lineHeight: Typography.body.lineHeight,
    textAlign: "center",
  },
  retryButton: {
    marginTop: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButtonPressed: {
    backgroundColor: theme.primaryDark,
  },
  retryLabel: {
    color: theme.onPrimary,
    fontSize: Typography.bodyMedium.fontSize,
    fontFamily: Typography.bodyMedium.fontFamily,
    fontWeight: "600",
  },
  olderLoaderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  olderLoaderText: {
    color: theme.textSecondary,
    fontSize: Typography.caption.fontSize,
    fontFamily: Typography.caption.fontFamily,
    fontWeight: "500",
  },
  olderButtonContainer: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  olderButton: {
    minHeight: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    backgroundColor: theme.surfaceContainerLow,
    borderWidth: 1,
    borderColor: theme.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  olderButtonPressed: {
    backgroundColor: theme.surfaceContainerHigh,
  },
  olderButtonLabel: {
    color: theme.primary,
    fontSize: Typography.caption.fontSize,
    fontFamily: Typography.caption.fontFamily,
    fontWeight: "600",
  },
});
