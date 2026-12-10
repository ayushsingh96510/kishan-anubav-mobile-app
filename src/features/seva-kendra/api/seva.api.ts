import { api, endPoints } from '@/shared/api';
import type { NearbyParams, ServiceCentre } from '../types/seva.types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T | null;
}

interface ApiCentre {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  distance_km: number | null;
  phone: string | null;
  is_verified: boolean;
}

interface ApiNearbyData {
  centres: ApiCentre[];
}

function unwrap<T>(res: ApiEnvelope<T>): T {
  if (!res?.success || res.data == null) {
    throw new Error(res?.message || 'Request failed');
  }
  return res.data;
}

function mapCentre(c: ApiCentre): ServiceCentre {
  return {
    id: c.id,
    name: c.name,
    address: c.address,
    latitude: c.lat,
    longitude: c.lng,
    phone: c.phone ?? null,
    isVerified: !!c.is_verified,
    distance: c.distance_km ?? undefined,
  };
}

// Detail pages read from this registry filled by nearby searches.
const centreRegistry = new Map<string, ServiceCentre>();

export async function getNearby(p: NearbyParams): Promise<ServiceCentre[]> {
  const { url, method } = endPoints.SEVA.NEARBY;
  const res = await api.request<ApiEnvelope<ApiNearbyData>, ApiEnvelope<ApiNearbyData>>({
    url,
    method,
    params: {
      lat: p.latitude,
      lng: p.longitude,
      category: 'CSC',
      radius_km: p.radiusKm,
      limit: p.limit ?? 20,
      use_ola_fallback: true,
    },
  });

  const centres = unwrap(res)
    .centres.map(mapCentre)
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));

  centres.forEach((c) => centreRegistry.set(c.id, c));
  return centres;
}

export function getCentreById(id: string): ServiceCentre | null {
  return centreRegistry.get(id) ?? null;
}
