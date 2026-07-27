import type { BloodGroup, OrganType } from '../types';

export const APP_NAME = 'AURA Health Network';
export const APP_SLOGAN = 'Tamil Nadu Blood & Organ Matching Infrastructure';

export const TOWNS = [
  'All Districts (Tamil Nadu)',
  'Chennai',
  'Coimbatore',
  'Madurai',
  'Tiruchirappalli (Trichy)',
  'Salem',
  'Tirunelveli',
  'Erode',
  'Vellore',
  'Tiruppur',
  'Thanjavur',
  'Kanchipuram',
  'Hosur / Krishnagiri',
  'Cuddalore',
  'Nagapattinam',
  'Kanyakumari',
  'Dindigul',
  'Karur',
  'Tiruvallur'
] as const;

export const BLOOD_GROUPS: BloodGroup[] = [
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
];

export const ORGAN_TYPES: OrganType[] = [
  'kidney', 'liver', 'heart', 'lung', 'pancreas'
];

export const DEFAULT_TOWN_CENTER = {
  lat: 13.0827,
  lng: 80.2707 // Chennai coordinates
};
