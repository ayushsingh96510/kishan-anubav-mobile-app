import { Colors, Radius, Typography } from "@/constants/theme";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface ParticipantAvatarProps {
  uri?: string | null;
  name: string;
  size?: number;
}

const theme = Colors.light;

export default function ParticipantAvatar({
  uri,
  name,
  size = 48,
}: ParticipantAvatarProps) {
  const trimmedUri = uri?.trim() ?? "";
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const circleStyle = {
    width: size,
    height: size,
    borderRadius: Radius.full,
  };

  if (trimmedUri) {
    return (
      <Image
        source={{ uri: trimmedUri }}
        style={[styles.image, circleStyle]}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
    );
  }

  return (
    <View style={[styles.fallback, circleStyle]}>
      <Text style={[styles.initial, size < 44 && styles.initialCompact]}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: theme.surfaceContainerLow,
  },
  fallback: {
    backgroundColor: theme.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    color: theme.primaryDark,
    fontSize: Typography.h3.fontSize,
    fontFamily: Typography.h3.fontFamily,
    fontWeight: "700",
  },
  initialCompact: {
    fontSize: Typography.bodyMedium.fontSize,
  },
});
