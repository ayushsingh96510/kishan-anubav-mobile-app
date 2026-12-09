import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Sun,
  Thermometer,
  Wind,
  Cloud,
  CloudFog,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import type { IDailyForecast, IWeatherData } from '@/shared/types/types';
interface WeatherCardProps {
  weather: IWeatherData;
}
type Condition = 'rainy' | 'hot' | 'clear';
function getConditionFromTemp(temp: number, rain: number): Condition {
  if (rain > 0) return 'rainy';
  if (temp >= 35) return 'hot';
  return 'clear';
}
function getCondition(weather: IWeatherData): Condition {
  return getConditionFromTemp(weather.temperature, weather.rain);
}
const conditionConfig: Record<Condition, { Icon: typeof Sun; bg: string; accent: string; ring: string }> = {
  clear: {
    Icon: Sun,
    bg: '#FFF8F0',
    accent: '#8F4E00',
    ring: 'rgba(143, 78, 0, 0.10)',
  },
  hot: {
    Icon: Thermometer,
    bg: '#FFF0E6',
    accent: '#C2410C',
    ring: 'rgba(194, 65, 12, 0.12)',
  },
  rainy: {
    Icon: CloudRain,
    bg: '#F0F4F8',
    accent: '#3B6E9F',
    ring: 'rgba(59, 110, 159, 0.10)',
  },
};
export default function WeatherCard({ weather }: WeatherCardProps) {
  const { t, i18n } = useTranslation('common');
  const c = Colors.light;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isForecastVisible, setIsForecastVisible] = useState(false);
  const dateLocale = i18n.language?.startsWith('hi') ? 'hi-IN' : 'en-IN';
  // Derive display values based on selected day
  const isToday = selectedIndex === 0;
  const selectedDay = weather.forecast?.[selectedIndex];
  const displayTemp = isToday
    ? weather.temperature
    : selectedDay
      ? Math.round((selectedDay.temperatureMax + selectedDay.temperatureMin) / 2)
      : weather.temperature;
  const displayHumidity = isToday ? weather.humidity : (selectedDay?.humidity ?? weather.humidity);
  const displayRain = isToday ? weather.rain : (selectedDay?.rain ?? weather.rain);
  const displayWind = isToday ? weather.windSpeed : (selectedDay?.windSpeed ?? weather.windSpeed);
  const displayTempMax = selectedDay?.temperatureMax;
  const displayTempMin = selectedDay?.temperatureMin;
  const condition = useMemo(
    () => (isToday ? getCondition(weather) : getConditionFromTemp(displayTemp, displayRain)),
    [weather, isToday, displayTemp, displayRain],
  );
  const { Icon, bg, accent, ring } = conditionConfig[condition];
  const headerLabel = isToday
  ? `${t('home.todayWeather')}, ${new Date().toLocaleDateString(dateLocale, {
      weekday: 'short',
      day: 'numeric'
    })}`
  : getDayLabel(selectedDay?.date ?? '', false, t('home.today'), dateLocale);
  const pulse = useSharedValue(1);
  pulse.value = withRepeat(
    withSequence(
      withTiming(1.12, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
      withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
    ),
    -1,
    true,
  );
  const iconAnim = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));
  const metricIcon = (icon: React.ReactNode, label: string) => (
    <View className="flex-row items-center gap-1">
      {icon}
      <Text className="text-[13px] font-semibold" style={{ color: c.onSurfaceVariant }}>
        {label}
      </Text>
    </View>
  );
  return (
    <Animated.View
      key={condition}
      entering={FadeIn.duration(400)}
      className="rounded-[20px] border px-4 py-4"
      style={{
        backgroundColor: bg,
        borderColor: `${accent}18`,
        shadowColor: accent,
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Animated.View
            className="h-8 w-8 items-center justify-center rounded-full"
            style={[iconAnim, { backgroundColor: ring }]}
          >
            <Icon size={16} color={accent} />
          </Animated.View>
          <Text className="text-[13px] font-semibold" style={{ color: accent }}>
            {headerLabel}
          </Text>
        </View>
        <View
          className="rounded-full px-2.5 py-1"
          style={{ backgroundColor: `${accent}10` }}
        >
          <Text className="text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
            {condition === 'rainy' ? t('home.rain') : `${displayTemp}°C`}
          </Text>
        </View>
      </View>
      {/* Temperature */}
      <View className="mt-4 flex-row items-baseline gap-1">
        <Text className="text-[40px] font-bold leading-none" style={{ color: c.onSurface }}>
          {displayTemp}
        </Text>
        <Text className="text-[20px] font-semibold leading-none" style={{ color: accent }}>
          °C
        </Text>
        {!isToday && displayTempMax != null && displayTempMin != null && (
          <Text className="text-[13px] font-medium ml-2" style={{ color: c.onSurfaceVariant }}>
            {Math.round(displayTempMin)}° / {Math.round(displayTempMax)}°
          </Text>
        )}
      </View>
      {/* Metrics */}
      <View className="mt-4 flex-row items-center gap-5">
        {metricIcon(
          <Droplets size={15} color={c.secondary} />,
          `${displayHumidity}%`,
        )}
        {metricIcon(
          <CloudRain size={15} color={accent} />,
          `${displayRain}mm`,
        )}
        {displayWind != null &&
          metricIcon(
            <Wind size={15} color={c.onSurfaceVariant} />,
            `${displayWind}km/h`,
          )}
      </View>
      {/* 7-Day Forecast */}
      {weather.forecast && weather.forecast.length > 0 && (
        <View className="mt-4"
          style={{
            borderTopWidth: 1,
            borderTopColor: `${accent}18`,
            paddingTop: 12,
          }}
        >
          <Pressable
            onPress={() => setIsForecastVisible((prev) => !prev)}
            className="flex-row items-center justify-between"
            accessibilityRole="button"
            accessibilityState={{ expanded: isForecastVisible }}
          >
            <Text className="text-[12px] font-semibold" style={{ color: accent }}>
              {t('home.weeklyForecast')}
            </Text>

            <View className="flex-row items-center gap-1">
              <Text className="text-[11px] font-semibold" style={{ color: accent }}>
                {isForecastVisible ? t('home.hide') : t('home.show')}
              </Text>

              {isForecastVisible ? (
                <ChevronUp size={16} color={accent} />
              ) : (
                <ChevronDown size={16} color={accent} />
              )}
            </View>
          </Pressable>

          {isForecastVisible && (
            <View className="mt-3">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {weather.forecast.map((day, idx) => (
                    <ForecastDayItem
                      key={day.date}
                      day={day}
                      accent={accent}
                      isToday={idx === 0}
                      isSelected={idx === selectedIndex}
                      todayLabel={t('home.today')}
                      dateLocale={dateLocale}
                      onPress={() => setSelectedIndex(idx)}
                    />
                  ))}
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      )}
    </Animated.View>
  );
}
/** Map WMO weather code to icon */
function getWeatherInfo(code: number): { label: string; Icon: typeof Sun } {
  if (code === 0) return { label: '☀️', Icon: Sun };
  if (code <= 3) return { label: '⛅', Icon: CloudSun };
  if (code <= 48) return { label: '🌫️', Icon: CloudFog };
  if (code <= 67) return { label: '🌧️', Icon: CloudRain };
  if (code <= 77) return { label: '❄️', Icon: CloudSnow };
  if (code <= 99) return { label: '⛈️', Icon: CloudRain };
  return { label: '☁️', Icon: Cloud };
}
function getDayLabel(
  dateStr: string,
  isToday: boolean,
  todayLabel: string,
  dateLocale: string,
): string {
  if (isToday) return todayLabel;
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(dateLocale, { weekday: 'short', day: 'numeric' });
}
function ForecastDayItem({
  day,
  accent,
  isToday,
  isSelected,
  todayLabel,
  dateLocale,
  onPress,
}: {
  day: IDailyForecast;
  accent: string;
  isToday: boolean;
  isSelected: boolean;
  todayLabel: string;
  dateLocale: string;
  onPress: () => void;
}) {
  const c = Colors.light;
  const { Icon } = getWeatherInfo(day.weatherCode);
  const label = getDayLabel(day.date, isToday, todayLabel, dateLocale);
  return (
    <Pressable onPress={onPress}>
      <View
        className="items-center rounded-[14px] px-3 py-2.5"
        style={{
          backgroundColor: isSelected ? `${accent}20` : 'transparent',
          borderWidth: isSelected ? 1.5 : 0,
          borderColor: isSelected ? accent : 'transparent',
          minWidth: 60,
        }}
      >
        <Text
          className="text-[11px] font-semibold"
          style={{ color: isSelected ? accent : c.onSurfaceVariant }}
        >
          {label}
        </Text>
        <View className="my-1.5">
          <Icon size={18} color={isSelected ? accent : c.onSurfaceVariant} />
        </View>
        <Text className="text-[13px] font-bold" style={{ color: isSelected ? accent : c.onSurface }}>
          {Math.round(day.temperatureMax)}°
        </Text>
        <Text className="text-[11px] font-medium" style={{ color: c.onSurfaceVariant }}>
          {Math.round(day.temperatureMin)}°
        </Text>
      </View>
    </Pressable>
  );
}
