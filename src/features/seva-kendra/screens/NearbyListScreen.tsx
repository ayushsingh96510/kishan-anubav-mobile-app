import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { MapPinOff, SearchX, WifiOff } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CentreCard from '../components/CentreCard';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { RADIUS_STEPS, SEVA_ROUTES } from '../constants';
import { useSevaLocation } from '../hooks/useSevaLocation';
import { useNearbyCentres } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';

function RadiusChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = Colors.light;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className="min-h-[48px] justify-center rounded-full border px-4"
      style={{ backgroundColor: active ? c.primary : 'white', borderColor: active ? c.primary : c.border }}
    >
      <Text className="text-[14px] font-semibold" style={{ color: active ? c.onPrimary : c.onSurface }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function NearbyListScreen() {
  const S = useSevaStrings();
  const c = Colors.light;
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const location = useSevaLocation();

  const { data, isLoading, isError, isFetching, refetch } = useNearbyCentres(radiusKm);
  const items = data ?? [];
  const nextRadius = RADIUS_STEPS.find((r) => r > radiusKm);

  const header = (
    <View className="pb-2">
      <Text className="mb-2 text-[13px] font-semibold" style={{ color: c.textMuted }}>
        {S.within}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {RADIUS_STEPS.map((r) => (
          <RadiusChip key={r} label={`${r} ${S.km}`} active={radiusKm === r} onPress={() => setRadiusKm(r)} />
        ))}
      </View>

      <View className="mb-3 mt-4 flex-row items-center justify-between">
        <Text className="text-[14px] font-semibold" style={{ color: c.textSecondary }}>
          {isFetching ? S.loading : S.resultsCount(items.length)}
        </Text>
        <Text className="text-[12px]" style={{ color: c.textMuted }}>
          {S.nearestFirst}
        </Text>
      </View>
    </View>
  );

  let empty: React.ReactElement | null = null;
  if (location.status === 'error') {
    empty = <StateMessage icon={MapPinOff} title={S.locationNeededTitle} body={S.locationNeededBody} actionLabel={S.retry} onAction={location.retry} />;
  } else if (location.status === 'loading' || isLoading) {
    empty = <LoadingState label={S.loading} />;
  } else if (isError) {
    empty = <StateMessage icon={WifiOff} title={S.errorTitle} body={S.errorBody} actionLabel={S.retry} onAction={() => refetch()} />;
  } else if (items.length === 0) {
    empty = nextRadius ? (
      <StateMessage icon={SearchX} title={S.emptyTitle} body={S.emptyBody} actionLabel={`${S.expandRadius} (${nextRadius} ${S.km})`} onAction={() => setRadiusKm(nextRadius)} />
    ) : (
      <StateMessage icon={SearchX} title={S.emptyTitle} body={S.emptyMax} />
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.cscCategory} />
      <FlatList
        data={empty ? [] : items}
        keyExtractor={(i) => i.id}
        ListHeaderComponent={location.status === 'ready' ? header : null}
        ListEmptyComponent={empty}
        renderItem={({ item }) => <CentreCard centre={item} onPress={() => router.push(SEVA_ROUTES.detail(item.id) as any)} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
