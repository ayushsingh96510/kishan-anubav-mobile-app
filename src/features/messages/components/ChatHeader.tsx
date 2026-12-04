import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import { ChevronLeft } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ParticipantAvatar from "./ParticipantAvatar";

interface ChatHeaderProps {
  name: string;
  username?: string | null;
  avatar?: string | null;
  onBack: () => void;
}

const theme = Colors.light;

export default function ChatHeader({
  name,
  username,
  avatar,
  onBack,
}: ChatHeaderProps) {
  const { t } = useTranslation("messages");
  const displayName = name.trim() || t("farmerFallback");
  const cleanUsername = username?.trim() ?? "";

  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={t("back")}
        hitSlop={4}
      >
        <ChevronLeft size={26} color={theme.text} strokeWidth={2.2} />
      </Pressable>

      <ParticipantAvatar uri={avatar} name={displayName} size={40} />

      <View style={styles.titleColumn}>
        <Text style={styles.name} numberOfLines={1}>
          {displayName}
        </Text>
        {cleanUsername ? (
          <Text style={styles.username} numberOfLines={1}>
            @{cleanUsername}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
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
  pressed: {
    backgroundColor: theme.surfaceContainerLow,
  },
  titleColumn: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    color: theme.text,
    fontSize: Typography.h3.fontSize,
    fontFamily: Typography.h3.fontFamily,
    fontWeight: "700",
    lineHeight: 24,
  },
  username: {
    color: theme.textMuted,
    fontSize: Typography.caption.fontSize,
    fontFamily: Typography.caption.fontFamily,
    fontWeight: "500",
  },
});
