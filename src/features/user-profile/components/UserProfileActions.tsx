import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { FontFamily } from '@/constants/fonts';
import { Share2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const theme = Colors.light;

interface UserProfileActionsProps {
  isFollowing: boolean;
  username?: string;
  onFollow?: () => void;
  onMessage?: () => void;
  onShare?: () => void;
  isMessagingLoading?: boolean;
}

const UserProfileActions = ({
  isFollowing,
  username,
  onFollow,
  onMessage,
  onShare,
  isMessagingLoading = false,
}: UserProfileActionsProps) => {
  const { t } = useTranslation('profile');

  const handleFollowPress = useCallback(() => {
    if (isFollowing) {
      Alert.alert(
        t('unfollowTitle'),
        username ? t('unfollowPrompt', { username }) : t('unfollowGenericPrompt'),
        [
          { text: t('cancel'), style: 'cancel' },
          { text: t('unfollowConfirm'), style: 'destructive', onPress: onFollow },
        ],
      );
    } else {
      onFollow?.();
    }
  }, [isFollowing, username, onFollow, t]);

  const messageDisabled = !onMessage || isMessagingLoading;

  return (
    <View style={styles.actionButtonsRow}>
      <TouchableOpacity
        style={[styles.followButton, isFollowing && styles.followingButton]}
        activeOpacity={0.8}
        onPress={handleFollowPress}
        accessibilityRole="button"
        accessibilityLabel={isFollowing ? t('followingAction') : t('follow')}
      >
        <Text
          style={[styles.followButtonText, isFollowing && styles.followingButtonText]}
          numberOfLines={1}
        >
          {isFollowing ? t('followingAction') : t('follow')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.secondaryButton, messageDisabled && styles.disabledButton]}
        activeOpacity={0.8}
        onPress={onMessage}
        disabled={messageDisabled}
        accessibilityRole="button"
        accessibilityLabel={t('message')}
      >
        {isMessagingLoading ? (
          <ActivityIndicator size="small" color={theme.primary} />
        ) : (
          <Text style={styles.secondaryButtonText} numberOfLines={1}>
            {t('message')}
          </Text>
        )}
      </TouchableOpacity>
      {/* Hided */}
      {/* <TouchableOpacity
        style={styles.iconButton}
        activeOpacity={0.8}
        onPress={onShare}
        disabled={!onShare}
        accessibilityRole="button"
        accessibilityLabel={t('share')}
      >
        <Share2 size={18} color={theme.text} />
      </TouchableOpacity> */}
    </View>
  );
};

const styles = StyleSheet.create({
  actionButtonsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  followButton: {
    flex: 1,
    minHeight: 42,
    backgroundColor: theme.primary,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  followButtonText: {
    color: theme.onPrimary,
    fontSize: Typography.bodyMedium.fontSize,
    fontFamily: FontFamily.bold,
    flexShrink: 1,
  },
  followingButton: {
    backgroundColor: theme.surfaceContainerLow,
    borderWidth: 1,
    borderColor: theme.borderLight,
  },
  followingButtonText: {
    color: theme.text,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 42,
    backgroundColor: theme.surfaceContainerLow,
    borderWidth: 1,
    borderColor: theme.borderLight,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  secondaryButtonText: {
    color: theme.text,
    fontSize: Typography.bodyMedium.fontSize,
    fontFamily: FontFamily.bold,
    flexShrink: 1,
  },
  iconButton: {
    width: 42,
    height: 42,
    backgroundColor: theme.surfaceContainerLow,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.borderLight,
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default UserProfileActions;
