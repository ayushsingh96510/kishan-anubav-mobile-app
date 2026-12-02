import { Colors } from '@/constants/theme';
import { BadgeCheck, Clock, Phone, Share2 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useSevaStrings } from '../i18n/strings';
import type { Helpline } from '../types/seva.types';
import { openDialer, shareText } from '../utils/actions';
import ActionButton from './ActionButton';
import { SampleBadge } from './Badges';

function prettyPhone(p: string) {
  // 18001801551 -> 1800-180-1551 (toll-free); otherwise leave as typed
  return /^1800\d{7}$/.test(p) ? `${p.slice(0, 4)}-${p.slice(4, 7)}-${p.slice(7)}` : p;
}

export default function HelplineCard({ helpline, compact }: { helpline: Helpline; compact?: boolean }) {
  const S = useSevaStrings();
  const c = Colors.light;

  return (
    <View
      className="mb-4 rounded-[24px] border bg-white p-4"
      style={{ borderColor: c.borderLight, shadowColor: '#79573F', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}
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
        ) : helpline.isSample ? (
          <SampleBadge />
        ) : null}
      </View>

      {helpline.phone ? (
        <Text className="mt-2 text-[28px] font-extrabold" style={{ color: c.secondary }}>
          {prettyPhone(helpline.phone)}
        </Text>
      ) : (
        <Text className="mt-2 text-[16px] font-semibold" style={{ color: c.textMuted }}>
          {S.numberSoon}
        </Text>
      )}

      <Text className="mt-1 text-[14px]" style={{ color: c.textSecondary }}>
        {helpline.purpose}
      </Text>

      {!compact ? (
        <View className="mt-2 gap-1">
          {helpline.hours ? (
            <View className="flex-row items-center gap-2">
              <Clock size={14} color={c.textMuted} />
              <Text className="text-[13px]" style={{ color: c.textSecondary }}>
                {helpline.hours}
              </Text>
            </View>
          ) : null}
          {helpline.languages.length ? (
            <Text className="text-[13px]" style={{ color: c.textSecondary }}>
              {S.languages}: {helpline.languages.join(', ')}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View className="mt-4 flex-row gap-2">
        <ActionButton icon={Phone} label={S.callNow} variant="filled" disabled={!helpline.phone} onPress={() => openDialer(helpline.phone)} />
        {!compact ? (
          <ActionButton
            icon={Share2}
            label={S.share}
            disabled={!helpline.phone}
            onPress={() => shareText(`${helpline.department}: ${helpline.phone}\n— कृषि अनुभव AI`)}
          />
        ) : null}
      </View>
    </View>
  );
}
