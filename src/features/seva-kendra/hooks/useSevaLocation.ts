import { useCurrentLocation } from '@/shared/hooks/useCurrentLocation';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

export type SevaLocation =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; latitude: number; longitude: number };

/** Uses device GPS location shared via the ["location"] query. */
export function useSevaLocation(): SevaLocation & { retry: () => void } {
  const { englishLocation, loading, error } = useCurrentLocation();
  const queryClient = useQueryClient();

  const retry = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['location'] });
  }, [queryClient]);

  if (englishLocation) {
    return { status: 'ready', latitude: englishLocation.latitude, longitude: englishLocation.longitude, retry };
  }
  if (loading && !error) {
    return { status: 'loading', retry };
  }
  return { status: 'error', retry };
}
