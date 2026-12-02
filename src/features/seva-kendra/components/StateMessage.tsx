import { Colors } from '@/constants/theme';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

interface Props {
  icon?: LucideIcon;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateMessage({ icon: Icon, title, body, actionLabel, onAction }: Props) {
  const c = Colors.light;
  return (
    <View className="items-center px-6 py-12">
      {Icon ? (
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: c.primaryMuted }}>
          <Icon size={28} color={c.primary} />
        </View>
      ) : null}
      <Text className="text-center text-[18px] font-bold" style={{ color: c.onSurface }}>
        {title}
      </Text>
      {body ? (
        <Text className="mt-2 text-center text-[15px]" style={{ color: c.textSecondary, lineHeight: 22 }}>
          {body}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          className="mt-5 min-h-[48px] items-center justify-center rounded-full px-6"
          style={{ backgroundColor: c.primary }}
        >
          <Text className="text-[15px] font-semibold" style={{ color: c.onPrimary }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function LoadingState({ label }: { label: string }) {
  const c = Colors.light;
  return (
    <View className="items-center py-16">
      <ActivityIndicator size="large" color={c.primary} />
      <Text className="mt-4 text-[15px]" style={{ color: c.textSecondary }}>
        {label}
      </Text>
    </View>
  );
}
