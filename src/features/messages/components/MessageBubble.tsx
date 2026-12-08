import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { DirectMessage } from "../types/messages.types";
import { formatMessageTime } from "../utils/formatMessageTime";

interface MessageBubbleProps {
  message: DirectMessage;
  isOwnMessage: boolean;
}

const theme = Colors.light;

export default function MessageBubble({
  message,
  isOwnMessage,
}: MessageBubbleProps) {
  const timestamp = formatMessageTime(message.createdAt);

  return (
    <View
      style={[
        styles.row,
        isOwnMessage ? styles.rowOutgoing : styles.rowIncoming,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isOwnMessage ? styles.bubbleOutgoing : styles.bubbleIncoming,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            isOwnMessage ? styles.textOutgoing : styles.textIncoming,
          ]}
        >
          {message.text}
        </Text>
        {timestamp ? (
          <Text
            style={[
              styles.timestamp,
              isOwnMessage ? styles.timestampOutgoing : styles.timestampIncoming,
            ]}
          >
            {timestamp}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
    paddingHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    flexDirection: "row",
  },
  rowOutgoing: {
    justifyContent: "flex-end",
  },
  rowIncoming: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.xl,
    gap: 4,
  },
  bubbleOutgoing: {
    backgroundColor: theme.primary,
    borderBottomRightRadius: Radius.sm,
  },
  bubbleIncoming: {
    backgroundColor: theme.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: theme.borderLight,
    borderBottomLeftRadius: Radius.sm,
  },
  messageText: {
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    lineHeight: 24,
  },
  textOutgoing: {
    color: theme.onPrimary,
  },
  textIncoming: {
    color: theme.text,
  },
  timestamp: {
    fontSize: Typography.small.fontSize,
    fontFamily: Typography.small.fontFamily,
    alignSelf: "flex-end",
  },
  timestampOutgoing: {
    color: theme.primaryLight,
  },
  timestampIncoming: {
    color: theme.textMuted,
  },
});
