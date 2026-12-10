import { Colors } from '@/constants/theme';
import { BadgeCheck, Phone } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useSevaStrings } from '../i18n/strings';
import { openDialer } from '../utils/actions';
import ActionButton from './ActionButton';

function prettyPhone(p: string) {
  return /^1800\d{7}$/.test(p) ? `${p.slice(0, 4)}-${p.slice(4, 7)}-${p.slice(7)}` : p;
}

export interface HelplineInfo {
  department: string;
  phone: string;
  purpose: string;
  isOfficial?: boolean;
}

export default function HelplineCard({ helpline }: { helpline: HelplineInfo }) {
  const S = useSevaStrings();
  const c = Colors.light;

  return (
    <View
      className="mb-4 rounded-[24px] border bg-white p-4"
      style={{
        borderColor: c.borderLight,
        shadowColor: '#79573F',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 pr-2 text-[17px] font-bold" style={{ color: c.onSurface }}>
          {helpline.department}
        </Text>
        {helpline.isOfficial ? (
          <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: c.successLight }}>
            <BadgeCheck size={14} color={c.success} />
            <Text className="text-[12px] font-semibold" style={{ color: c.success }}>
              {S.official}
            </Text>
          </View>
        ) : null}
      </View>

      <Text className="mt-2 text-[28px] font-extrabold" style={{ color: c.secondary }}>
        {prettyPhone(helpline.phone)}
      </Text>

      <Text className="mt-1 text-[14px]" style={{ color: c.textSecondary }}>
        {helpline.purpose}
      </Text>

      <View className="mt-4 flex-row">
        <ActionButton icon={Phone} label={S.callNow} variant="filled" onPress={() => openDialer(helpline.phone)} />
      </View>
    </View>
  );
}
