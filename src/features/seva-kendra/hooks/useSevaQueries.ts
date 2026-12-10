import { useQuery } from '@tanstack/react-query';
import { getCentreById, getNearby } from '../api/seva.api';
import { useSevaLocation } from './useSevaLocation';

const round = (n: number) => Math.round(n * 1000) / 1000;

export function useNearbyCentres(radiusKm: number, limit?: number) {
  const location = useSevaLocation();
  const ready = location.status === 'ready';
  const lat = ready ? location.latitude : 0;
  const lng = ready ? location.longitude : 0;

  return useQuery({
    queryKey: ['seva', 'nearby', round(lat), round(lng), 'CSC', radiusKm, limit ?? null],
    queryFn: () => getNearby({ latitude: lat, longitude: lng, radiusKm, limit }),
    enabled: ready,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });
}

export function useCentre(id: string | undefined) {
  return useQuery({
    queryKey: ['seva', 'centre', id],
    queryFn: () => getCentreById(id as string),
    enabled: !!id,
    staleTime: Infinity,
  });
}
