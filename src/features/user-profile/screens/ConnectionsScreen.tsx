import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle, ChevronLeft, Inbox } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ConnectionRow from '../components/ConnectionRow';
import { useConnections } from '../hooks/useConnections';
import type { ConnectionType } from '../types/userProfile.types';

type AppTheme = typeof Colors.light;

export default function ConnectionsScreen() {
  const { t } = useTranslation('profile');
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'] as AppTheme;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const params = useLocalSearchParams<{ id?: string | string[]; type?: string }>();
  const userId = Array.isArray(params.id) ? params.id[0] : params.id ?? '';
  const type: ConnectionType = params.type === 'following' ? 'following' : 'followers';

  const query = useConnections(userId, type);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total ?? items.length;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(private)/(tabs)');
  };

  const handleEndReached = () => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  };

  const renderEmpty = () => {
    if (query.isLoading) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      );
    }

    if (query.isError) {
      return (
        <View style={styles.centerState}>
          <AlertTriangle size={44} color={theme.error} strokeWidth={1.5} />
          <Text style={styles.stateTitle}>{t('connectionsError')}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => query.refetch()}
            accessibilityRole="button"
          >
            <Text style={styles.retryLabel}>{t('retry')}</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.centerState}>
        <Inbox size={44} color={theme.textSecondary} strokeWidth={1.5} />
        <Text style={styles.stateTitle}>
          {type === 'followers' ? t('noFollowers') : t('noFollowing')}
        </Text>
        <Text style={styles.stateMessage}>
          {type === 'followers' ? t('noFollowersMessage') : t('noFollowingMessage')}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('common:back', { defaultValue: 'Back' })}
        >
          <ChevronLeft size={26} color={theme.text} strokeWidth={2.2} />
        </Pressable>
        <View style={styles.titleColumn}>
          <Text style={styles.title}>
            {type === 'followers' ? t('followers') : t('following')}
          </Text>
          {total > 0 ? <Text style={styles.subtitle}>{total}</Text> : null}
        </View>
        <View style={styles.backButton} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConnectionRow user={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={items.length === 0 ? styles.emptyContent : undefined}
        ListEmptyComponent={renderEmpty}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <View style={styles.footer}>
              <ActivityIndicator size="small" color={theme.primary} />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => query.refetch()}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.borderLight,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleColumn: {
      flex: 1,
      alignItems: 'center',
    },
    title: {
      color: theme.text,
      fontSize: Typography.h3.fontSize,
      fontWeight: '700',
    },
    subtitle: {
      color: theme.textSecondary,
      fontSize: Typography.caption.fontSize,
      marginTop: 2,
    },
    emptyContent: {
      flexGrow: 1,
    },
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.xxl * 2,
      gap: Spacing.sm,
    },
    stateTitle: {
      color: theme.text,
      fontSize: Typography.h3.fontSize,
      fontWeight: '700',
      textAlign: 'center',
    },
    stateMessage: {
      color: theme.textSecondary,
      fontSize: Typography.body.fontSize,
      lineHeight: Typography.body.lineHeight,
      textAlign: 'center',
    },
    retryButton: {
      marginTop: Spacing.sm,
      minHeight: 48,
      paddingHorizontal: Spacing.lg,
      borderRadius: Radius.full,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    retryLabel: {
      color: theme.onPrimary,
      fontSize: Typography.bodyMedium.fontSize,
      fontWeight: '600',
    },
    footer: {
      paddingVertical: Spacing.md,
      alignItems: 'center',
    },
  });
