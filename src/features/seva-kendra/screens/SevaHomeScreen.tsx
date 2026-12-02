import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { ChevronRight, Search } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryGrid from '../components/CategoryGrid';
import CentreCard from '../components/CentreCard';
import HelplineCard from '../components/HelplineCard';
import LocationBar from '../components/LocationBar';
import LocationPickerSheet from '../components/LocationPickerSheet';
import { SampleBanner } from '../components/Badges';
import SevaHeader from '../components/SevaHeader';
import { SEVA_ROUTES } from '../constants';
import { useSevaLocation } from '../hooks/useSevaLocation';
import { useHelplines, useNearbyCentres } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';
import { useSevaStore } from '../store/seva.store';
import type { ServiceCategory } from '../types/seva.types';

export default function SevaHomeScreen() {
  const S = useSevaStrings();
  const c = Colors.light;
  const { location, retryGps } = useSevaLocation();
  const openWith = useSevaStore((s) => s.openWith);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');

  const helplines = useHelplines();
  const kcc = helplines.data?.find((h) => h.isOfficial) ?? helplines.data?.[0];
  const popular = useNearbyCentres(null, 25, '');

  const goList = (category: ServiceCategory | null, query = '') => {
    openWith(category, query);
    router.push(SEVA_ROUTES.list as any);
  };

  const onCategory = (cat: ServiceCategory) => {
    if (cat === 'HELPLINE') router.push(SEVA_ROUTES.helplines as any);
    else goList(cat);
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.title} />
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text className="mb-4 text-[15px]" style={{ color: c.textSecondary }}>
          {S.subtitle}
        </Text>

        <LocationBar location={location} onPress={() => setPickerOpen(true)} />

        <View className="mt-4 min-h-[52px] flex-row items-center gap-3 rounded-full border bg-white px-4" style={{ borderColor: c.borderLight }}>
          <Search size={20} color={c.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={S.searchPlaceholder}
            placeholderTextColor={c.textMuted}
            returnKeyType="search"
            onSubmitEditing={() => search.trim() && goList(null, search.trim())}
            className="flex-1 text-[16px]"
            style={{ color: c.onSurface }}
          />
        </View>

        <View className="mt-6">
          <CategoryGrid onSelect={onCategory} />
        </View>

        {kcc ? (
          <View className="mt-4">
            <Text className="mb-3 text-[18px] font-bold" style={{ color: c.onSurface }}>
              {S.importantHelpline}
            </Text>
            <HelplineCard helpline={kcc} compact />
          </View>
        ) : null}

        <View className="mt-2 flex-row items-center justify-between">
          <Text className="text-[18px] font-bold" style={{ color: c.onSurface }}>
            {S.popularNearby}
          </Text>
          <Pressable onPress={() => goList(null)} className="min-h-[44px] flex-row items-center">
            <Text className="text-[14px] font-bold" style={{ color: c.primary }}>
              {S.viewAll}
            </Text>
            <ChevronRight size={18} color={c.primary} />
          </Pressable>
        </View>

        <View className="mt-2">
          {popular.data?.some((x) => x.isSample) ? <SampleBanner /> : null}
          {popular.data?.slice(0, 3).map((centre) => (
            <CentreCard key={centre.id} centre={centre} onPress={() => router.push(SEVA_ROUTES.detail(centre.id) as any)} />
          ))}
        </View>
      </ScrollView>

      <LocationPickerSheet visible={pickerOpen} onClose={() => setPickerOpen(false)} onUseGps={retryGps} />
    </SafeAreaView>
  );
}
