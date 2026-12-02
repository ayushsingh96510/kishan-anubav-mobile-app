import { Colors } from '@/constants/theme';
import { MapPin } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSevaStrings } from '../i18n/strings';
import type { SevaLocation } from '../hooks/useSevaLocation';

export default function LocationBar({ location, onPress }: { location: SevaLocation; onPress: () => void }) {
  const S = useSevaStrings();
  const c = Colors.light;

  const label =
    location.status === 'loading' ? S.locating : location.status === 'needs-manual' ? S.pickLocation : location.label || S.pickLocation;
  const tag = location.status === 'ready' ? (location.source === 'gps' ? S.gps : S.manual) : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${S.change}`}
      className="min-h-[52px] flex-row items-center gap-3 rounded-2xl border bg-white px-4"
      style={{ borderColor: c.borderLight }}
    >
      <MapPin size={20} color={c.primary} />
      <View className="flex-1">
        <Text className="text-[16px] font-semibold" style={{ color: c.onSurface }} numberOfLines={1}>
          {label}
        </Text>
        {tag ? (
          <Text className="text-[12px]" style={{ color: c.textMuted }}>
            {tag}
          </Text>
        ) : null}
      </View>
      <Text className="text-[14px] font-bold" style={{ color: c.primary }}>
        {S.change}
      </Text>
    </Pressable>
  );
}
