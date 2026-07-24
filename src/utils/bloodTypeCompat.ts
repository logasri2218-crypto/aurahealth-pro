import type { BloodGroup } from '../types';

export const BLOOD_COMPATIBILITY_MATRIX: Record<BloodGroup, { canDonateTo: BloodGroup[]; canReceiveFrom: BloodGroup[] }> = {
  'O-': {
    canDonateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal donor
    canReceiveFrom: ['O-']
  },
  'O+': {
    canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+']
  },
  'A-': {
    canDonateTo: ['A-', 'A+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-']
  },
  'A+': {
    canDonateTo: ['A+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+']
  },
  'B-': {
    canDonateTo: ['B-', 'B+', 'AB-', 'AB+'],
    canReceiveFrom: ['O-', 'B-']
  },
  'B+': {
    canDonateTo: ['B+', 'AB+'],
    canReceiveFrom: ['O-', 'O+', 'B-', 'B+']
  },
  'AB-': {
    canDonateTo: ['AB-', 'AB+'],
    canReceiveFrom: ['O-', 'A-', 'B-', 'AB-']
  },
  'AB+': {
    canDonateTo: ['AB+'],
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] // Universal recipient
  }
};

/**
 * Check if donor blood type is compatible with recipient blood type
 */
export function isBloodCompatible(donorType: BloodGroup, recipientType: BloodGroup): boolean {
  return BLOOD_COMPATIBILITY_MATRIX[donorType].canDonateTo.includes(recipientType);
}

/**
 * Calculate HLA tissue compatibility score (0-100%) for organ matching
 */
export function calculateHLACompatibilityScore(donorHLA: string, patientHLA: string, donorBlood: BloodGroup, patientBlood: BloodGroup): number {
  if (!isBloodCompatible(donorBlood, patientBlood)) {
    return 0; // Blood type mismatch renders organ incompatible
  }

  // Compare HLA alleles (e.g., HLA-A*02, HLA-B*27, HLA-DRB1*04)
  const donorAlleles = donorHLA.split(',').map(s => s.trim().toUpperCase());
  const patientAlleles = patientHLA.split(',').map(s => s.trim().toUpperCase());

  let matches = 0;
  donorAlleles.forEach(allele => {
    if (patientAlleles.includes(allele)) {
      matches++;
    }
  });

  const baseScore = Math.round((matches / Math.max(donorAlleles.length, 1)) * 100);
  // Add small weighted boost if exact blood type match
  return Math.min(100, donorBlood === patientBlood ? baseScore + 10 : baseScore);
}
