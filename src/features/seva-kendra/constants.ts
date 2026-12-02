import { Building2, Landmark, MoreHorizontal, Phone, Sprout, Stethoscope, type LucideIcon } from 'lucide-react-native';
import type { ServiceCategory } from './types/seva.types';

export const CATEGORY_ORDER: ServiceCategory[] = ['CSC', 'KVK', 'AGRI_OFFICE', 'VETERINARY', 'HELPLINE', 'OTHER'];

export const CATEGORY_ICON: Record<ServiceCategory, LucideIcon> = {
  CSC: Building2,
  KVK: Sprout,
  AGRI_OFFICE: Landmark,
  VETERINARY: Stethoscope,
  HELPLINE: Phone,
  OTHER: MoreHorizontal,
};

export const SEVA_ROUTES = {
  home: '/(private)/(stack)/seva',
  list: '/(private)/(stack)/seva/list',
  helplines: '/(private)/(stack)/seva/helplines',
  detail: (id: string) => `/(private)/(stack)/seva/${id}`,
} as const;
