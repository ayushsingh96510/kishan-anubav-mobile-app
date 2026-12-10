import { Colors } from '@/constants/theme';
import { ShieldCheck, ShieldQuestion } from 'lucide-react-native';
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
