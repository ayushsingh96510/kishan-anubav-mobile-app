import { Colors, Spacing, Typography } from '@/constants/theme';
import { useAuthStore } from '@/features/auth/store/auth.store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ConnectionUser } from '../types/userProfile.types';

type AppTheme = typeof Colors.light;

interface ConnectionRowProps {
  user: ConnectionUser;
}

const ConnectionRow = ({ user }: ConnectionRowProps) => {
  const colorScheme = useColorScheme();
  const ownUserId = useAuthStore((state) => state.user?.id);
  const theme = Colors[colorScheme ?? 'light'] as AppTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const avatarUri = user.avatar?.trim() ?? '';
  const displayName = user.fullName?.trim() || user.username?.trim() || 'Farmer';
  const initial = displayName.charAt(0).toUpperCase() || '?';
  const handlePress = () => {
    if (user.id === ownUserId) {
      router.push('/(private)/(stack)/client-profile');
      return;
    }
    router.push(`/(private)/(stack)/user-profile?id=${user.id}`);
  };

  return (
    <Pressable
      style={styles.row}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={displayName}
    >
      {avatarUri ? (
        <Image cachePolicy="none" source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={styles.avatarInitial}>{initial}</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
        {user.username ? (
          <Text style={styles.username} numberOfLines={1}>@{user.username}</Text>
        ) : null}
        {user.bio ? (
          <Text style={styles.bio} numberOfLines={1}>{user.bio}</Text>
        ) : null}
      </View>

      <ChevronRight size={20} color={theme.textMuted} />
    </Pressable>
  );
};

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    row: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.borderLight,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.surfaceContainerLow,
    },
    avatarFallback: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: {
      color: theme.primary,
      fontSize: Typography.h3.fontSize,
      fontWeight: '700',
    },
    info: {
      flex: 1,
      gap: 2,
    },
    name: {
      color: theme.text,
      fontSize: Typography.body.fontSize,
      fontWeight: '600',
    },
    username: {
      color: theme.textMuted,
      fontSize: Typography.caption.fontSize,
    },
    bio: {
      color: theme.textSecondary,
      fontSize: Typography.caption.fontSize,
    },
  });

export default ConnectionRow;
