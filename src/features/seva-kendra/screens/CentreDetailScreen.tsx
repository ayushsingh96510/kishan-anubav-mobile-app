import { Colors } from '@/constants/theme';
import { useLocalSearchParams } from 'expo-router';
import { Building2, MapPin, Navigation, Phone, SearchX, Share2 } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ActionButton from '../components/ActionButton';
import { VerifiedBadge } from '../components/Badges';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { useCentre } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';
import { formatDistance, openDialer, openDirections, shareText } from '../utils/actions';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const c = Colors.light;
  return (
    <View className="mt-5 rounded-[20px] border bg-white p-4" style={{ borderColor: c.borderLight }}>
      <Text className="mb-2 text-[13px] font-semibold" style={{ color: c.textMuted }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function CentreDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = (() => {
    try {
      return rawId ? decodeURIComponent(rawId) : rawId;
    } catch {
      return rawId;
    }
  })();
  const S = useSevaStrings();
  const c = Colors.light;
  const insets = useSafeAreaInsets();
  const { data: centre, isLoading, isError, refetch } = useCentre(id);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
        <SevaHeader title={S.details} />
        <LoadingState label={S.loading} />
      </SafeAreaView>
    );
  }

  if (isError || !centre) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
        <SevaHeader title={S.details} />
        <StateMessage icon={SearchX} title={isError ? S.errorTitle : S.notFound} actionLabel={isError ? S.retry : undefined} onAction={isError ? () => refetch() : undefined} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.cscCategory} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-start gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: c.primaryMuted }}>
            <Building2 size={26} color={c.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[22px] font-bold" style={{ color: c.onSurface }}>
              {centre.name}
            </Text>
            <View className="mt-3 flex-row flex-wrap items-center gap-2">
              <VerifiedBadge verified={centre.isVerified} />
              {centre.distance !== undefined ? (
                <Text className="text-[14px] font-bold" style={{ color: c.secondary }}>
                  {formatDistance(centre.distance, S.km)}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <Section title={S.address}>
          <View className="flex-row items-start gap-2">
            <MapPin size={18} color={c.primary} style={{ marginTop: 2 }} />
            <Text className="flex-1 text-[16px]" style={{ color: c.onSurface, lineHeight: 23 }}>
              {centre.address}
            </Text>
          </View>
        </Section>

        <Section title={S.phone}>
          <Text className="text-[18px] font-bold" style={{ color: centre.phone ? c.onSurface : c.textMuted }}>
            {centre.phone ?? S.phoneUnavailable}
          </Text>
        </Section>

        <View className="mt-5 flex-row">
          <ActionButton
            icon={Share2}
            label={S.share}
            variant="soft"
            onPress={() => shareText(S.shareMsg(centre.name, centre.phone))}
          />
        </View>
      </ScrollView>

      {/* Primary actions stay reachable without scrolling */}
      <View
        className="absolute bottom-0 left-0 right-0 flex-row gap-3 border-t px-5 pt-3"
        style={{ backgroundColor: c.background, borderColor: c.borderLight, paddingBottom: insets.bottom + 12 }}
      >
        <ActionButton icon={Phone} label={S.callNow} variant="filled" disabled={!centre.phone} onPress={() => openDialer(centre.phone)} />
        <ActionButton icon={Navigation} label={S.getDirections} onPress={() => openDirections(centre.latitude, centre.longitude)} />
      </View>
    </SafeAreaView>
  );
}
