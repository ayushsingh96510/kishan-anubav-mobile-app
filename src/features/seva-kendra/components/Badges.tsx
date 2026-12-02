import { Colors } from '@/constants/theme';
import { FlaskConical, ShieldCheck, ShieldQuestion } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useSevaStrings } from '../i18n/strings';

export function VerifiedBadge({ verified }: { verified: boolean }) {
  const S = useSevaStrings();
  const c = Colors.light;
  const color = verified ? c.success : c.warning;
  const Icon = verified ? ShieldCheck : ShieldQuestion;
  return (
    <View
      className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
      style={{ backgroundColor: verified ? c.successLight : 'rgba(217,119,6,0.12)' }}
    >
      <Icon size={14} color={color} />
      <Text className="text-[12px] font-semibold" style={{ color }}>
        {verified ? S.verified : S.unverified}
      </Text>
    </View>
  );
}

export function SampleBadge() {
  const S = useSevaStrings();
  const c = Colors.light;
  return (
    <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: c.surfaceContainerHigh }}>
      <FlaskConical size={13} color={c.textSecondary} />
      <Text className="text-[12px] font-semibold" style={{ color: c.textSecondary }}>
        {S.sample}
      </Text>
    </View>
  );
}

export function SampleBanner() {
  const S = useSevaStrings();
  const c = Colors.light;
  return (
    <View className="mb-4 flex-row items-start gap-2 rounded-2xl px-4 py-3" style={{ backgroundColor: 'rgba(217,119,6,0.10)' }}>
      <FlaskConical size={16} color={c.warning} style={{ marginTop: 3 }} />
      <Text className="flex-1 text-[13px]" style={{ color: c.textSecondary, lineHeight: 19 }}>
        {S.sampleBanner}
      </Text>
    </View>
  );
}
