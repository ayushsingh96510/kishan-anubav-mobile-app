import { Colors } from '@/constants/theme';
import { Building2, Info, MapPin, Navigation, Phone } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSevaStrings } from '../i18n/strings';
import type { ServiceCentre } from '../types/seva.types';
import { formatDistance, openDialer, openDirections } from '../utils/actions';
import ActionButton from './ActionButton';
import { VerifiedBadge } from './Badges';

export default function CentreCard({ centre, onPress }: { centre: ServiceCentre; onPress: () => void }) {
  const S = useSevaStrings();
  const c = Colors.light;
  const distance = formatDistance(centre.distance, S.km);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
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
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: c.primaryMuted }}>
          <Building2 size={22} color={c.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-bold" style={{ color: c.onSurface }}>
            {centre.name}
          </Text>
          <View className="mt-2 flex-row flex-wrap items-center gap-2">
            <VerifiedBadge verified={centre.isVerified} />
          </View>
        </View>
        {distance ? (
          <Text className="text-[15px] font-bold" style={{ color: c.secondary }}>
            {distance}
          </Text>
        ) : null}
      </View>

      <View className="mt-3 flex-row items-start gap-2">
        <MapPin size={16} color={c.textMuted} style={{ marginTop: 2 }} />
        <Text className="flex-1 text-[14px]" style={{ color: c.textSecondary }}>
          {centre.address}
        </Text>
      </View>

      <View className="mt-4 flex-row gap-2">
        <ActionButton icon={Phone} label={S.call} variant="filled" disabled={!centre.phone} onPress={() => openDialer(centre.phone)} />
        <ActionButton icon={Navigation} label={S.directions} onPress={() => openDirections(centre.latitude, centre.longitude)} />
        <ActionButton icon={Info} label={S.details} onPress={onPress} />
      </View>
    </Pressable>
  );
}
