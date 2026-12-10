import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { Building2, ChevronRight, MapPinOff, SearchX, WifiOff } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CentreCard from '../components/CentreCard';
import HelplineCard from '../components/HelplineCard';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { SEVA_ROUTES } from '../constants';
import { useSevaLocation } from '../hooks/useSevaLocation';
import { useNearbyCentres } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';

export default function SevaHomeScreen() {
  const S = useSevaStrings();
  const c = Colors.light;
  const location = useSevaLocation();
  const popular = useNearbyCentres(25, 3);
  const popularItems = popular.data?.slice(0, 3) ?? [];

  const openList = () => router.push(SEVA_ROUTES.list as any);

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.title} />
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Text className="mb-5 text-[16px]" style={{ color: c.textSecondary, lineHeight: 24 }}>
          {S.subtitle}
        </Text>

        <Pressable
          onPress={openList}
          accessibilityRole="button"
          accessibilityLabel={S.cscCategory}
          className="min-h-[76px] flex-row items-center gap-3 rounded-[20px] border bg-white px-4 py-3 active:opacity-85"
          style={{ borderColor: c.borderLight }}
        >
          <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: c.primaryMuted }}>
            <Building2 size={24} color={c.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-[16px] font-bold" style={{ color: c.onSurface }}>
              {S.cscCategory}
            </Text>
            <Text className="mt-0.5 text-[13px] font-medium" style={{ color: c.textSecondary }}>
              {S.cscDesc}
            </Text>
          </View>
          <ChevronRight size={20} color={c.textMuted} />
        </Pressable>

        <View className="mt-5">
          <Text className="mb-3 text-[18px] font-bold" style={{ color: c.onSurface }}>
            {S.importantHelpline}
          </Text>
          <HelplineCard
            helpline={{
              department: S.kccDepartment,
              phone: '18001801551',
              purpose: S.kccPurpose,
              isOfficial: true,
            }}
          />
        </View>

        <View className="mt-2 flex-row items-center justify-between">
          <Text className="text-[18px] font-bold" style={{ color: c.onSurface }}>
            {S.popularNearby}
          </Text>
          <Pressable onPress={openList} accessibilityRole="button" className="min-h-[48px] flex-row items-center">
            <Text className="text-[14px] font-bold" style={{ color: c.primary }}>
              {S.viewAll}
            </Text>
            <ChevronRight size={18} color={c.primary} />
          </Pressable>
        </View>

        <View className="mt-2">
          {location.status === 'loading' || popular.isLoading ? (
            <LoadingState label={S.loading} />
          ) : location.status === 'error' ? (
            <StateMessage icon={MapPinOff} title={S.locationNeededTitle} body={S.locationNeededBody} actionLabel={S.retry} onAction={location.retry} />
          ) : popular.isError ? (
            <StateMessage icon={WifiOff} title={S.errorTitle} body={S.errorBody} actionLabel={S.retry} onAction={() => popular.refetch()} />
          ) : popularItems.length === 0 ? (
            <StateMessage icon={SearchX} title={S.emptyTitle} body={S.emptyBody} actionLabel={S.viewAll} onAction={openList} />
          ) : (
            popularItems.map((centre) => (
              <CentreCard key={centre.id} centre={centre} onPress={() => router.push(SEVA_ROUTES.detail(centre.id) as any)} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
