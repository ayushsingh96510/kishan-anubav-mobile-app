import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { MapPinOff, Search, SearchX, WifiOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SampleBanner } from '../components/Badges';
import CentreCard from '../components/CentreCard';
import LocationBar from '../components/LocationBar';
import LocationPickerSheet from '../components/LocationPickerSheet';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { SEVA_ROUTES } from '../constants';
import { useSevaLocation } from '../hooks/useSevaLocation';
import { useNearbyCentres } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';
import { RADIUS_STEPS, useSevaStore } from '../store/seva.store';
import type { Ownership } from '../types/seva.types';

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = Colors.light;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className="min-h-[44px] justify-center rounded-full border px-4"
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
  const { category, radiusKm, ownership, query, setRadiusKm, setOwnership, setQuery } = useSevaStore();
  const { location, retryGps } = useSevaLocation();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState(query);

  const { data, isLoading, isError, isFetching, refetch } = useNearbyCentres(category, radiusKm, query);

  const items = useMemo(
    () => (data ?? []).filter((x) => ownership === 'ALL' || x.ownership === ownership),
    [data, ownership],
  );

  const nextRadius = RADIUS_STEPS.find((r) => r > radiusKm);
  const title = category ? S.categories[category] : S.allServices;

  const header = (
    <View className="pb-2">
      <LocationBar location={location} onPress={() => setPickerOpen(true)} />

      <View className="mt-3 min-h-[52px] flex-row items-center gap-3 rounded-full border bg-white px-4" style={{ borderColor: c.borderLight }}>
        <Search size={20} color={c.textMuted} />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={S.searchPlaceholder}
          placeholderTextColor={c.textMuted}
          returnKeyType="search"
          onSubmitEditing={() => setQuery(draft.trim())}
          className="flex-1 text-[16px]"
          style={{ color: c.onSurface }}
        />
      </View>

      <Text className="mb-2 mt-4 text-[13px] font-semibold" style={{ color: c.textMuted }}>
        {S.within}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {RADIUS_STEPS.map((r) => (
          <Chip key={r} label={`${r} ${S.km}`} active={radiusKm === r} onPress={() => setRadiusKm(r)} />
        ))}
      </View>
      <View className="mt-2 flex-row flex-wrap gap-2">
        {(['ALL', 'GOVT', 'PRIVATE'] as const).map((o) => (
          <Chip key={o} label={S.ownership[o]} active={ownership === (o as Ownership | 'ALL')} onPress={() => setOwnership(o)} />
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
      {items.some((x) => x.isSample) ? <SampleBanner /> : null}
    </View>
  );

  let empty: React.ReactElement | null = null;
  if (location.status === 'needs-manual') {
    empty = <StateMessage icon={MapPinOff} title={S.locationNeededTitle} body={S.locationNeededBody} actionLabel={S.pickLocation} onAction={() => setPickerOpen(true)} />;
  } else if (location.status === 'loading' || isLoading) {
    empty = <LoadingState label={S.loading} />;
  } else if (isError) {
    empty = <StateMessage icon={WifiOff} title={S.errorTitle} body={S.errorBody} actionLabel={S.retry} onAction={() => refetch()} />;
  } else if (items.length === 0) {
    empty = nextRadius ? (
      <StateMessage icon={SearchX} title={S.emptyTitle} body={S.emptyBody} actionLabel={`${S.expandRadius} (${nextRadius} ${S.km})`} onAction={() => setRadiusKm(nextRadius)} />
    ) : (
      <StateMessage icon={SearchX} title={S.emptyTitle} body={S.emptyMax} actionLabel={S.pickLocation} onAction={() => setPickerOpen(true)} />
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={title} />
      <FlatList
        data={empty ? [] : items}
        keyExtractor={(i) => i.id}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderItem={({ item }) => <CentreCard centre={item} onPress={() => router.push(SEVA_ROUTES.detail(item.id) as any)} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
      <LocationPickerSheet visible={pickerOpen} onClose={() => setPickerOpen(false)} onUseGps={retryGps} />
    </SafeAreaView>
  );
}
