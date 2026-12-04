import { Colors, Spacing, Typography } from "@/constants/theme";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { ConversationItem } from "../types/messages.types";
import { formatConversationTimestamp } from "../utils/formatMessageTime";
import ParticipantAvatar from "./ParticipantAvatar";

interface ConversationRowProps {
  conversation: ConversationItem;
  onPress: (conversation: ConversationItem) => void;
}

const theme = Colors.light;

export default function ConversationRow({
  conversation,
  onPress,
}: ConversationRowProps) {
  const { t } = useTranslation("messages");
  const { participant, lastMessage, lastMessageAt, updatedAt } = conversation;

  const displayName =
    participant.fullName?.trim() ||
    participant.username?.trim() ||
    t("farmerFallback");

  const previewText = lastMessage?.text?.trim() || t("noMessagesYet");
  const timestamp = formatConversationTimestamp(
    lastMessageAt ?? updatedAt,
    t
  );

  return (
    <TouchableOpacity
      onPress={() => onPress(conversation)}
      activeOpacity={0.8}
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={displayName}
    >
      <ParticipantAvatar
        uri={participant.avatar}
        name={displayName}
        size={48}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          {timestamp ? (
            <Text style={styles.timestamp} numberOfLines={1}>
              {timestamp}
            </Text>
          ) : null}
        </View>

        <Text
          style={[
            styles.preview,
            !lastMessage && styles.previewMuted,
          ]}
          numberOfLines={1}
        >
          {previewText}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    backgroundColor: theme.surfaceContainerLowest,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.borderLight,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  name: {
    flex: 1,
    color: theme.text,
    fontSize: 17,
    fontFamily: Typography.h3.fontFamily,
    fontWeight: "700",
    lineHeight: 24,
  },
  timestamp: {
    color: theme.textMuted,
    fontSize: Typography.caption.fontSize,
    fontFamily: Typography.caption.fontFamily,
    fontWeight: "500",
  },
  preview: {
    color: theme.textSecondary,
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    lineHeight: 22,
  },
  previewMuted: {
    color: theme.textMuted,
  },
});
