import { Colors } from '@/constants/theme';
import { ChevronLeft, ChevronRight, LocateFixed, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSevaStrings } from '../i18n/strings';
import { GEO_TREE } from '../mock/seva.mock';
import { useSevaStore } from '../store/seva.store';
import type { GeoNode } from '../types/seva.types';

interface Props {
  visible: boolean;
  onClose: () => void;
  onUseGps: () => void;
}

/** Bottom sheet: "use current location" or State > District > Block > Village (sample tree). */
export default function LocationPickerSheet({ visible, onClose, onUseGps }: Props) {
  const S = useSevaStrings();
  const c = Colors.light;
  const insets = useSafeAreaInsets();
  const setManual = useSevaStore((s) => s.setManualLocation);
  const [path, setPath] = useState<GeoNode[]>([]);

  useEffect(() => {
    if (visible) setPath([]);
  }, [visible]);

  const options = path.length ? path[path.length - 1].children ?? [] : GEO_TREE;
  const isEn = S.lang.startsWith('en');

  const choose = (node: GeoNode) => {
    if (node.children?.length) {
      setPath((p) => [...p, node]);
      return;
    }
    const names = [...path.slice(1), node].map((n) => (isEn ? n.nameEn : n.name));
    setManual({
      label: names.reverse().join(', '),
      latitude: node.latitude ?? 0,
      longitude: node.longitude ?? 0,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
      <View
        className="rounded-t-[28px] px-5 pt-4"
        style={{ backgroundColor: c.background, paddingBottom: insets.bottom + 16, maxHeight: '75%' }}
      >
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-[20px] font-bold" style={{ color: c.onSurface }}>
            {S.pickTitle}
          </Text>
          <Pressable onPress={onClose} accessibilityLabel={S.close} className="h-12 w-12 items-center justify-center">
            <X size={24} color={c.onSurface} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            onUseGps();
            onClose();
          }}
          className="mb-4 min-h-[52px] flex-row items-center gap-3 rounded-2xl px-4"
          style={{ backgroundColor: c.primaryMuted }}
        >
          <LocateFixed size={20} color={c.primary} />
          <Text className="text-[16px] font-semibold" style={{ color: c.primary }}>
            {S.useCurrent}
          </Text>
        </Pressable>

        <View className="mb-2 flex-row items-center">
          {path.length > 0 ? (
            <Pressable onPress={() => setPath((p) => p.slice(0, -1))} className="mr-2 min-h-[44px] flex-row items-center">
              <ChevronLeft size={20} color={c.primary} />
              <Text className="text-[14px] font-semibold" style={{ color: c.primary }}>
                {S.back}
              </Text>
            </Pressable>
          ) : null}
          <Text className="flex-1 text-[14px] font-semibold" style={{ color: c.textSecondary }} numberOfLines={1}>
            {S.levels[Math.min(path.length, 3)]}
            {path.length ? ` · ${isEn ? path[path.length - 1].nameEn : path[path.length - 1].name}` : ''}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {options.map((node) => (
            <Pressable
              key={node.id}
              onPress={() => choose(node)}
              className="min-h-[52px] flex-row items-center justify-between border-b"
              style={{ borderColor: c.borderLight }}
            >
              <View>
                <Text className="text-[16px] font-semibold" style={{ color: c.onSurface }}>
                  {isEn ? node.nameEn : node.name}
                </Text>
                <Text className="text-[12px]" style={{ color: c.textMuted }}>
                  {isEn ? node.name : node.nameEn}
                </Text>
              </View>
              {node.children?.length ? <ChevronRight size={20} color={c.textMuted} /> : null}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}
