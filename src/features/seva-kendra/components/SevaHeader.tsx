import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function SevaHeader({ title, right }: { title: string; right?: ReactNode }) {
  const c = Colors.light;
  return (
    <View className="flex-row items-center gap-2 px-3 py-2" style={{ backgroundColor: c.background }}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(private)/(tabs)'))}
        accessibilityRole="button"
        accessibilityLabel="Back"
        className="h-12 w-12 items-center justify-center rounded-full"
      >
        <ChevronLeft size={26} color={c.onSurface} />
      </Pressable>
      <Text className="flex-1 text-[20px] font-bold" style={{ color: c.onSurface }} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}
