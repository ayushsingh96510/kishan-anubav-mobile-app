import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import { router } from "expo-router";
import {
  AlertTriangle,
  ChevronLeft,
  MessageCircle,
} from "lucide-react-native";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ConversationRow from "../components/ConversationRow";
import { useConversations } from "../hooks/useConversations";
import type { ConversationItem } from "../types/messages.types";

const theme = Colors.light;

export default function ConversationsScreen() {
  const { t } = useTranslation("messages");
  const { conversations, isLoading, isRefreshing, error, refetch } =
    useConversations();

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(private)/(tabs)/feed");
  }, []);

  const handleOpenConversation = useCallback((conversation: ConversationItem) => {
    const displayName =
      conversation.participant.fullName?.trim() ||
      conversation.participant.username?.trim() ||
      t("farmerFallback");

    router.push({
      pathname: "/(private)/(stack)/messages/[id]",
      params: {
        id: conversation.id,
        name: displayName,
        username: conversation.participant.username ?? "",
        avatar: conversation.participant.avatar ?? "",
      },
    });
  }, [t]);

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.stateMessage}>{t("loading")}</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerState}>
          <AlertTriangle size={44} color={theme.error} strokeWidth={1.5} />
          <Text style={styles.stateTitle}>{t("errorTitle")}</Text>
          <Text style={styles.stateMessage}>{error}</Text>
          <Pressable
            onPress={() => void refetch()}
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

    return (
      <View style={styles.centerState}>
        <View style={styles.emptyIconCircle}>
          <MessageCircle size={32} color={theme.primary} strokeWidth={1.8} />
        </View>
        <Text style={styles.stateTitle}>{t("emptyTitle")}</Text>
        <Text style={styles.stateMessage}>{t("emptyMessage")}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("back")}
          hitSlop={4}
        >
          <ChevronLeft size={26} color={theme.text} strokeWidth={2.2} />
        </Pressable>

        <Text style={styles.title} numberOfLines={1}>
          {t("title")}
        </Text>

        <View style={styles.backButton} />
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ConversationRow
            conversation={item}
            onPress={handleOpenConversation}
          />
        )}
        contentContainerStyle={
          conversations.length === 0 ? styles.emptyContent : undefined
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refetch()}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    backgroundColor: theme.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: theme.borderLight,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonPressed: {
    backgroundColor: theme.surfaceContainerLow,
  },
  title: {
    flex: 1,
    textAlign: "center",
    color: theme.text,
    fontSize: Typography.h2.fontSize,
    fontFamily: Typography.h2.fontFamily,
    fontWeight: "700",
    lineHeight: Typography.h2.lineHeight,
  },
  emptyContent: {
    flexGrow: 1,
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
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
});
