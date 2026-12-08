import { router } from 'expo-router';
import { MessageCircle } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

const theme = Colors.light;

export default function FeedHeader() {
  const { t } = useTranslation('feed');

  return (
    <View style={styles.header}>
      <Text style={styles.title}>{t('title')}</Text>
      <Pressable
        onPress={() => router.push('/(private)/(stack)/conversations')}
        style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t('messages:openMessages')}
      >
        <MessageCircle size={24} color={theme.primary} strokeWidth={2.1} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: theme.borderLight,
    backgroundColor: theme.card,
  },
  title: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '800',
    color: theme.text,
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: theme.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
