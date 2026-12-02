import { useCurrentLocation } from '@/shared/hooks/useCurrentLocation';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useSevaStore } from '../store/seva.store';

export type SevaLocation =
  | { status: 'loading' }
  | { status: 'needs-manual' }
  | { status: 'ready'; source: 'gps' | 'manual'; latitude: number; longitude: number; label: string };

/**
 * Manual location wins; otherwise GPS (shares the existing ["location"] query with Home).
 * If GPS is denied/unavailable the feature stays usable via the manual picker.
 */
export function useSevaLocation() {
  const manual = useSevaStore((s) => s.manualLocation);
  const clearManual = useSevaStore((s) => s.setManualLocation);
  const { englishLocation, localizedLocation, loading, error } = useCurrentLocation();
  const queryClient = useQueryClient();

  const retryGps = useCallback(() => {
    clearManual(null);
    queryClient.invalidateQueries({ queryKey: ['location'] });
  }, [clearManual, queryClient]);

  let location: SevaLocation;
  if (manual) {
    location = { status: 'ready', source: 'manual', latitude: manual.latitude, longitude: manual.longitude, label: manual.label };
  } else if (englishLocation) {
    const l = localizedLocation ?? englishLocation;
    const label = [l.city || l.subregion, l.region].filter(Boolean).join(', ');
    location = { status: 'ready', source: 'gps', latitude: englishLocation.latitude, longitude: englishLocation.longitude, label };
  } else if (loading && !error) {
    location = { status: 'loading' };
  } else {
    location = { status: 'needs-manual' };
  }

  return { location, retryGps };
}
