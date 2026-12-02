import { useQuery } from '@tanstack/react-query';
import { getCentreById, getHelplines, getNearby } from '../api/seva.api';
import type { ServiceCategory } from '../types/seva.types';
import { useSevaLocation } from './useSevaLocation';

const round = (n: number) => Math.round(n * 1000) / 1000;

export function useNearbyCentres(category: ServiceCategory | null, radiusKm: number, query: string) {
  const { location } = useSevaLocation();
  const ready = location.status === 'ready';
  const lat = ready ? location.latitude : 0;
  const lng = ready ? location.longitude : 0;

  return useQuery({
    queryKey: ['seva', 'nearby', round(lat), round(lng), category, radiusKm, query.trim()],
    queryFn: () => getNearby({ latitude: lat, longitude: lng, category, radius: radiusKm * 1000, q: query }),
    enabled: ready,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCentre(id: string | undefined) {
  return useQuery({
    queryKey: ['seva', 'centre', id],
    queryFn: () => getCentreById(id as string),
    enabled: !!id,
  });
}

export function useHelplines() {
  return useQuery({
    queryKey: ['seva', 'helplines'],
    queryFn: getHelplines,
    staleTime: 1000 * 60 * 60,
  });
}
