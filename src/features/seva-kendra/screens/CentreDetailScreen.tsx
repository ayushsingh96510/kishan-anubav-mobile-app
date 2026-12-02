import { Colors } from '@/constants/theme';
import { useLocalSearchParams } from 'expo-router';
import { CheckCircle2, Clock, Flag, MapPin, Navigation, Phone, SearchX, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ActionButton from '../components/ActionButton';
import { SampleBadge, VerifiedBadge } from '../components/Badges';
import ReportSheet from '../components/ReportSheet';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { CATEGORY_ICON } from '../constants';
import { useCentre } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';
import { formatDate, formatDistance, openDialer, openDirections, shareText } from '../utils/actions';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const c = Colors.light;
  return (
    <View className="mt-5 rounded-[20px] border bg-white p-4" style={{ borderColor: c.borderLight }}>
      <Text className="mb-2 text-[13px] font-bold uppercase" style={{ color: c.textMuted, letterSpacing: 0.5 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function CentreDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const S = useSevaStrings();
  const c = Colors.light;
  const insets = useSafeAreaInsets();
  const { data: centre, isLoading, isError, refetch } = useCentre(id);
  const [reportOpen, setReportOpen] = useState(false);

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

  const Icon = CATEGORY_ICON[centre.category];
  const lastVerified = formatDate(centre.lastVerifiedAt, S.lang);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.categories[centre.category]} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-start gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: c.primaryMuted }}>
            <Icon size={26} color={c.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[22px] font-bold" style={{ color: c.onSurface }}>
              {centre.name}
            </Text>
            <Text className="mt-1 text-[14px]" style={{ color: c.textSecondary }}>
              {centre.description}
            </Text>
            <View className="mt-3 flex-row flex-wrap items-center gap-2">
              <VerifiedBadge verified={centre.isVerified} />
              {centre.isSample ? <SampleBadge /> : null}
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

        <Section title={S.hours}>
          <View className="flex-row items-center gap-2">
            <Clock size={18} color={c.primary} />
            <Text className="flex-1 text-[16px]" style={{ color: centre.openingHours ? c.onSurface : c.textMuted }}>
              {centre.openingHours ?? S.hoursUnknown}
            </Text>
          </View>
        </Section>

        {centre.services.length ? (
          <Section title={S.services}>
            {centre.services.map((s) => (
              <View key={s} className="mb-2 flex-row items-start gap-2">
                <CheckCircle2 size={18} color={c.success} style={{ marginTop: 2 }} />
                <Text className="flex-1 text-[16px]" style={{ color: c.onSurface }}>
                  {s}
                </Text>
              </View>
            ))}
          </Section>
        ) : null}

        <Text className="mt-4 text-[13px]" style={{ color: c.textMuted }}>
          {S.lastVerified}: {lastVerified ?? S.notVerifiedYet}
        </Text>

        <View className="mt-4 flex-row gap-2">
          <ActionButton
            icon={Share2}
            label={S.share}
            variant="soft"
            onPress={() => shareText(S.shareMsg(centre.name, centre.phone))}
          />
          <ActionButton icon={Flag} label={S.reportIssue} variant="soft" onPress={() => setReportOpen(true)} />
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

      <ReportSheet visible={reportOpen} onClose={() => setReportOpen(false)} centreId={centre.id} />
    </SafeAreaView>
  );
}
