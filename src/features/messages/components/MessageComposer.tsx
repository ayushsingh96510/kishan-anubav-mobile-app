import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import { Send } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface MessageComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  isSending: boolean;
  errorMessage?: string | null;
}

const theme = Colors.light;

export default function MessageComposer({
  value,
  onChangeText,
  onSend,
  isSending,
  errorMessage,
}: MessageComposerProps) {
  const { t } = useTranslation("messages");
  const canSend = value.trim().length > 0 && !isSending;

  return (
    <View style={styles.wrapper}>
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.composerRow}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={t("composerPlaceholder")}
          placeholderTextColor={theme.textMuted}
          multiline
          maxLength={2000}
          textAlignVertical="center"
          editable={!isSending}
          accessibilityLabel={t("composerPlaceholder")}
        />

        <TouchableOpacity
          onPress={onSend}
          disabled={!canSend}
          activeOpacity={0.8}
          style={[
            styles.sendButton,
            canSend ? styles.sendButtonActive : styles.sendButtonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("send")}
        >
          {isSending ? (
            <ActivityIndicator size="small" color={theme.onPrimary} />
          ) : (
            <Send
              size={20}
              color={canSend ? theme.onPrimary : theme.textMuted}
              strokeWidth={2.2}
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: theme.borderLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  errorBanner: {
    backgroundColor: theme.errorLight,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs + 2,
  },
  errorText: {
    color: theme.error,
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    lineHeight: 22,
  },
  composerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    backgroundColor: theme.surfaceContainerLow,
    color: theme.text,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: theme.borderLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: Typography.body.fontSize,
    fontFamily: Typography.body.fontFamily,
    lineHeight: 22,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonActive: {
    backgroundColor: theme.primary,
  },
  sendButtonDisabled: {
    backgroundColor: theme.surfaceContainer,
  },
});
