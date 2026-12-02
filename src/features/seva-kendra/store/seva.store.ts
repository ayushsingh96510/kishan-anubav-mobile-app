import { create } from 'zustand';
import type { ManualLocation, Ownership, ServiceCategory } from '../types/seva.types';

export const RADIUS_STEPS = [5, 10, 25, 50] as const;

interface SevaState {
  /** In-memory only on purpose: exact location must not be stored permanently. */
  manualLocation: ManualLocation | null;
  category: ServiceCategory | null;
  radiusKm: number;
  ownership: Ownership | 'ALL';
  query: string;
  setManualLocation: (l: ManualLocation | null) => void;
  setCategory: (c: ServiceCategory | null) => void;
  setRadiusKm: (r: number) => void;
  setOwnership: (o: Ownership | 'ALL') => void;
  setQuery: (q: string) => void;
  openWith: (category: ServiceCategory | null, query?: string) => void;
}

export const useSevaStore = create<SevaState>((set) => ({
  manualLocation: null,
  category: null,
  radiusKm: 25,
  ownership: 'ALL',
  query: '',
  setManualLocation: (manualLocation) => set({ manualLocation }),
  setCategory: (category) => set({ category }),
  setRadiusKm: (radiusKm) => set({ radiusKm }),
  setOwnership: (ownership) => set({ ownership }),
  setQuery: (query) => set({ query }),
  openWith: (category, query = '') => set({ category, query, radiusKm: 25, ownership: 'ALL' }),
}));
