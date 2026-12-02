import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SEVA_ROUTES } from '../constants';
import { useSevaStrings } from '../i18n/strings';

/** Prominent Home-screen card: "Find Kisan services near you" + Explore. */
export default function SevaEntryCard() {
  const S = useSevaStrings();
  const c = Colors.light;
  return (
    <Pressable
      onPress={() => router.push(SEVA_ROUTES.home as any)}
      accessibilityRole="button"
      accessibilityLabel={S.entryTitle}
      className="flex-row items-center gap-4 rounded-[24px] border p-5"
      style={{
        backgroundColor: c.primaryLight,
        borderColor: 'rgba(143, 78, 0, 0.10)',
        shadowColor: '#79573F',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: c.secondary }}>
        <MapPin size={26} color="#FFFFFF" />
      </View>
      <View className="flex-1">
        <Text className="text-[17px] font-bold" style={{ color: c.onPrimaryContainer }}>
          {S.entryTitle}
        </Text>
        <Text className="mt-0.5 text-[13px]" style={{ color: c.textSecondary }}>
          {S.entrySub}
        </Text>
      </View>
      <View className="min-h-[44px] items-center justify-center rounded-full px-4" style={{ backgroundColor: c.primary }}>
        <Text className="text-[14px] font-semibold" style={{ color: c.onPrimary }}>
          {S.explore}
        </Text>
      </View>
    </Pressable>
  );
}
