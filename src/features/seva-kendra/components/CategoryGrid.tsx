import { Colors } from '@/constants/theme';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CATEGORY_ICON, CATEGORY_ORDER } from '../constants';
import { useSevaStrings } from '../i18n/strings';
import type { ServiceCategory } from '../types/seva.types';

function CategoryTile({ id, onSelect }: { id: ServiceCategory; onSelect: (c: ServiceCategory) => void }) {
  const [pressed, setPressed] = useState(false);
  const S = useSevaStrings();
  const c = Colors.light;
  const Icon = CATEGORY_ICON[id];
  const isGreen = id === 'KVK' || id === 'VETERINARY';
  const tint = isGreen ? c.secondary : c.primary;

  return (
    <View style={{ width: '33.333%', padding: 6 }}>
      <Pressable
        onPress={() => onSelect(id)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        accessibilityRole="button"
        accessibilityLabel={S.categories[id]}
        className="min-h-[104px] items-center justify-center rounded-[20px] border bg-white px-2 py-3"
        style={{ borderColor: c.borderLight, opacity: pressed ? 0.85 : 1 }}
      >
        <View
          className="mb-2 h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: isGreen ? c.successLight : c.primaryMuted }}
        >
          <Icon size={24} color={tint} />
        </View>
        <Text className="text-center text-[13px] font-semibold" style={{ color: c.onSurface }} numberOfLines={2}>
          {S.categoryShort[id]}
        </Text>
      </Pressable>
    </View>
  );
}

/** 3x2 icon + label cards (icon-plus-text, not icon-only). */
export default function CategoryGrid({ onSelect }: { onSelect: (c: ServiceCategory) => void }) {
  return (
    <View className="flex-row flex-wrap" style={{ marginHorizontal: -6 }}>
      {CATEGORY_ORDER.map((id) => (
        <CategoryTile key={id} id={id} onSelect={onSelect} />
      ))}
    </View>
  );
}
