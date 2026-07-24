import type { BloodGroup, OrganType } from '../types';

export const APP_NAME = 'AURA Health Network';
export const APP_SLOGAN = 'Cross-Hospital Blood & Organ Matching Infrastructure';

export const TOWNS = [
  'All Towns',
  'Town A (Central District)',
  'Town B (North Medical Zone)',
  'Town C (West Suburban)',
  'Town D (East Coastal)'
] as const;

export const BLOOD_GROUPS: BloodGroup[] = [
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
];

export const ORGAN_TYPES: OrganType[] = [
  'kidney', 'liver', 'heart', 'lung', 'pancreas'
];

export const DEFAULT_TOWN_CENTER = {
  lat: 12.9716,
  lng: 77.5946
};
