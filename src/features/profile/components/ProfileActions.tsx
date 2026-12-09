import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { FontFamily } from '@/constants/fonts';
import { useColorScheme } from '@/hooks/use-color-scheme';
// import { User } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type AppTheme = typeof Colors.light;

interface ProfileActionsProps {
  onEditPress: () => void;
}

const ProfileActions = ({ onEditPress }: ProfileActionsProps) => {
  const { t } = useTranslation('profile');
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'] as AppTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.actionButtonsRow]}>
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.8}
        onPress={onEditPress}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText} numberOfLines={1}>{t('editProfile')}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.primaryButton}
        activeOpacity={0.8}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText} numberOfLines={1}>{t('shareProfile')}</Text>
      </TouchableOpacity>

      {/* hided for now */}
      {/* <TouchableOpacity
        style={styles.iconButton}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={t('discoverPeople')}
      >
        <User size={18} color={theme.text} />
      </TouchableOpacity> */}
    </View>
  );
};

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    actionButtonsRow: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.lg,
      gap: Spacing.sm,
      marginBottom: Spacing.md,
    },
    primaryButton: {
      flex: 1,
      minHeight: 42,
      backgroundColor: theme.surfaceContainerLow,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.borderLight,
    },
    primaryButtonText: {
      color: theme.text,
      fontSize: Typography.bodyMedium.fontSize,
      fontFamily: FontFamily.bold,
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
  });


  export default ProfileActions;
