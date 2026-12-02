import { Colors } from '@/constants/theme';
import { WifiOff } from 'lucide-react-native';
import { FlatList, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SampleBanner } from '../components/Badges';
import HelplineCard from '../components/HelplineCard';
import SevaHeader from '../components/SevaHeader';
import { LoadingState, StateMessage } from '../components/StateMessage';
import { useHelplines } from '../hooks/useSevaQueries';
import { useSevaStrings } from '../i18n/strings';

/** Separate from location-based centres: helplines are national / state level. */
export default function HelplineScreen() {
  const S = useSevaStrings();
  const c = Colors.light;
  const { data, isLoading, isError, refetch } = useHelplines();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: c.background }} edges={['top']}>
      <SevaHeader title={S.helplinesTitle} />
      {isLoading ? (
        <LoadingState label={S.loading} />
      ) : isError || !data ? (
        <StateMessage icon={WifiOff} title={S.errorTitle} body={S.errorBody} actionLabel={S.retry} onAction={() => refetch()} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(h) => h.id}
          ListHeaderComponent={
            <>
              <Text className="mb-4 text-[14px]" style={{ color: c.textSecondary }}>
                {S.helplinesNote}
              </Text>
              {data.some((h) => h.isSample) ? <SampleBanner /> : null}
            </>
          }
          renderItem={({ item }) => <HelplineCard helpline={item} />}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
