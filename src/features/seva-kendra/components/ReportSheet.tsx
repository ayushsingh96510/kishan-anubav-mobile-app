import { Colors } from '@/constants/theme';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { postReport } from '../api/seva.api';
import { useSevaStrings } from '../i18n/strings';

/**
 * "Report incorrect information". UI-only in the prototype.
 * Wording deliberately says "we received your note" – never "complaint registered"
 * (per planning doc: don't imply a government complaint was filed).
 */
export default function ReportSheet({ visible, onClose, centreId }: { visible: boolean; onClose: () => void; centreId: string }) {
  const S = useSevaStrings();
  const c = Colors.light;
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const mutation = useMutation({ mutationFn: () => postReport({ centreId, reason: reason ?? '', note }) });

  useEffect(() => {
    if (visible) {
      setReason(null);
      setNote('');
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="rounded-t-[28px] px-5 pt-4" style={{ backgroundColor: c.background, paddingBottom: insets.bottom + 16 }}>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-[20px] font-bold" style={{ color: c.onSurface }}>
              {S.reportTitle}
            </Text>
            <Pressable onPress={onClose} accessibilityLabel={S.close} className="h-12 w-12 items-center justify-center">
              <X size={24} color={c.onSurface} />
            </Pressable>
          </View>

          {mutation.isSuccess ? (
            <View className="items-center py-8">
              <CheckCircle2 size={44} color={c.success} />
              <Text className="mt-3 text-center text-[16px]" style={{ color: c.onSurface, lineHeight: 24 }}>
                {S.reportThanks}
              </Text>
              <Pressable onPress={onClose} className="mt-5 min-h-[48px] items-center justify-center rounded-full px-8" style={{ backgroundColor: c.primary }}>
                <Text className="text-[15px] font-semibold" style={{ color: c.onPrimary }}>
                  {S.close}
                </Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text className="mb-2 text-[15px] font-semibold" style={{ color: c.textSecondary }}>
                {S.reportWhat}
              </Text>
              <View className="mb-4 flex-row flex-wrap gap-2">
                {S.reportReasons.map((r) => {
                  const active = reason === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setReason(r)}
                      className="min-h-[44px] justify-center rounded-full border px-4"
                      style={{ backgroundColor: active ? c.primary : 'white', borderColor: active ? c.primary : c.border }}
                    >
                      <Text className="text-[14px] font-semibold" style={{ color: active ? c.onPrimary : c.onSurface }}>
                        {r}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder={S.reportNote}
                placeholderTextColor={c.textMuted}
                multiline
                className="mb-4 min-h-[80px] rounded-2xl border bg-white px-4 py-3 text-[16px]"
                style={{ borderColor: c.borderLight, color: c.onSurface, textAlignVertical: 'top' }}
              />
              <Pressable
                disabled={!reason || mutation.isPending}
                onPress={() => mutation.mutate()}
                className="min-h-[52px] items-center justify-center rounded-full"
                style={{ backgroundColor: !reason || mutation.isPending ? c.surfaceContainerHigh : c.primary }}
              >
                <Text className="text-[16px] font-bold" style={{ color: !reason ? c.textMuted : c.onPrimary }}>
                  {mutation.isPending ? S.sending : S.send}
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
