// Field names follow the planning doc's `service_centres` schema (camelCase),
// so swapping the mock API for the real backend needs no UI changes.

export type ServiceCategory = 'CSC' | 'KVK' | 'AGRI_OFFICE' | 'VETERINARY' | 'HELPLINE' | 'OTHER';
export type Ownership = 'GOVT' | 'PRIVATE';

export interface ServiceCentre {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  state: string;
  district: string;
  block: string;
  village?: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  openingHours: string | null;
  isVerified: boolean;
  source: string;
  lastVerifiedAt: string | null; // ISO date
  isActive: boolean;
  services: string[];
  ownership: Ownership;
  /** true => prototype/sample record, NOT real data */
  isSample: boolean;
  /** km from the farmer; filled by the nearby search */
  distance?: number;
}

export interface Helpline {
  id: string;
  department: string;
  phone: string | null;
  purpose: string;
  hours: string | null;
  languages: string[];
  isOfficial: boolean;
  source: string;
  lastVerifiedAt: string | null;
  isSample: boolean;
}

export interface NearbyParams {
  latitude: number;
  longitude: number;
  category?: ServiceCategory | null;
  /** metres, same as the planned GET /api/seva/nearby contract */
  radius: number;
  q?: string;
}

export interface ManualLocation {
  label: string;
  latitude: number;
  longitude: number;
}

export interface ReportPayload {
  centreId: string;
  reason: string;
  note?: string;
}

export interface GeoNode {
  id: string;
  name: string;
  nameEn: string;
  latitude?: number;
  longitude?: number;
  children?: GeoNode[];
}
