export interface ServiceCentre {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  isVerified: boolean;
  distance?: number;
}

export interface NearbyParams {
  latitude: number;
  longitude: number;
  radiusKm: number;
  limit?: number;
}
