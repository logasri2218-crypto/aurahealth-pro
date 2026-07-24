import type { Hospital, BloodInventoryItem, BloodRequest, Donor, OrganQueueItem, CrossTownMatch, AppNotification, DonationRecord } from '../types';

export const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'Apollo City Hospital & Organ Institute',
    address: '42 Medical Enclave, Central Ave, Town A',
    latitude: 12.9716,
    longitude: 77.5946,
    town: 'Town A (Central District)',
    phone: '+91 80 2345 6789',
    email: 'contact@apollocity.org',
    blood_bank_available: true,
    organ_center_available: true,
    icu_available: true,
    icu_beds_available: 14,
    is_verified: true,
    admin_user_id: 'usr-admin-1',
    rating: 4.9,
    reviews_count: 142,
    emergency_phone: '+91 98765 43210'
  },
  {
    id: 'hosp-2',
    name: 'St. Mary Specialized Trauma Center',
    address: '108 Relief Road, Town A',
    latitude: 12.9850,
    longitude: 77.6050,
    town: 'Town A (Central District)',
    phone: '+91 80 3456 7890',
    email: 'trauma@stmary-health.org',
    blood_bank_available: true,
    organ_center_available: false,
    icu_available: true,
    icu_beds_available: 8,
    is_verified: true,
    admin_user_id: 'usr-admin-2',
    rating: 4.7,
    reviews_count: 98,
    emergency_phone: '+91 98765 43211'
  },
  {
    id: 'hosp-3',
    name: 'North Medical Zone General Hospital',
    address: '89 Boulevard Tech Park, Town B',
    latitude: 13.0350,
    longitude: 77.5890,
    town: 'Town B (North Medical Zone)',
    phone: '+91 80 4567 8901',
    email: 'info@northmed.org',
    blood_bank_available: true,
    organ_center_available: true,
    icu_available: true,
    icu_beds_available: 22,
    is_verified: true,
    admin_user_id: 'usr-admin-3',
    rating: 4.8,
    reviews_count: 210,
    emergency_phone: '+91 98765 43212'
  },
  {
    id: 'hosp-4',
    name: 'Grace Community Healthcare Center',
    address: '15 Green Park Road, Town B',
    latitude: 13.0210,
    longitude: 77.6120,
    town: 'Town B (North Medical Zone)',
    phone: '+91 80 5678 9012',
    email: 'help@gracehealth.org',
    blood_bank_available: true,
    organ_center_available: false,
    icu_available: false,
    icu_beds_available: 0,
    is_verified: true,
    admin_user_id: 'usr-admin-4',
    rating: 4.5,
    reviews_count: 64,
    emergency_phone: '+91 98765 43213'
  },
  {
    id: 'hosp-5',
    name: 'Westside Multi-Specialty Hospital',
    address: '77 Coastal Highway, Town C',
    latitude: 12.9350,
    longitude: 77.5320,
    town: 'Town C (West Suburban)',
    phone: '+91 80 6789 0123',
    email: 'reception@westsidehospital.in',
    blood_bank_available: true,
    organ_center_available: true,
    icu_available: true,
    icu_beds_available: 11,
    is_verified: true,
    admin_user_id: 'usr-admin-5',
    rating: 4.6,
    reviews_count: 87,
    emergency_phone: '+91 98765 43214'
  }
];

export const INITIAL_BLOOD_INVENTORY: BloodInventoryItem[] = [
  { id: 'inv-1', hospital_id: 'hosp-1', blood_group: 'O-', units_available: 4, units_reserved: 2, expiry_date: '2026-08-15', last_updated: '2026-07-24T06:00:00Z' },
  { id: 'inv-2', hospital_id: 'hosp-1', blood_group: 'O+', units_available: 18, units_reserved: 4, expiry_date: '2026-08-20', last_updated: '2026-07-24T06:00:00Z' },
  { id: 'inv-3', hospital_id: 'hosp-1', blood_group: 'A+', units_available: 12, units_reserved: 3, expiry_date: '2026-08-18', last_updated: '2026-07-24T06:00:00Z' },
  { id: 'inv-4', hospital_id: 'hosp-1', blood_group: 'B+', units_available: 15, units_reserved: 1, expiry_date: '2026-08-22', last_updated: '2026-07-24T06:00:00Z' },
  { id: 'inv-5', hospital_id: 'hosp-1', blood_group: 'AB+', units_available: 7, units_reserved: 0, expiry_date: '2026-08-25', last_updated: '2026-07-24T06:00:00Z' },
  
  { id: 'inv-6', hospital_id: 'hosp-3', blood_group: 'O-', units_available: 1, units_reserved: 1, expiry_date: '2026-08-10', last_updated: '2026-07-24T07:00:00Z' },
  { id: 'inv-7', hospital_id: 'hosp-3', blood_group: 'O+', units_available: 22, units_reserved: 5, expiry_date: '2026-08-28', last_updated: '2026-07-24T07:00:00Z' },
  { id: 'inv-8', hospital_id: 'hosp-3', blood_group: 'AB-', units_available: 2, units_reserved: 1, expiry_date: '2026-08-12', last_updated: '2026-07-24T07:00:00Z' },
];

export const INITIAL_BLOOD_REQUESTS: BloodRequest[] = [
  {
    id: 'req-101',
    hospital_id: 'hosp-1',
    hospital_name: 'Apollo City Hospital & Organ Institute',
    patient_name: 'Elena Rostova',
    blood_group: 'O-',
    units_needed: 4,
    units_fulfilled: 1,
    urgency_level: 'critical',
    status: 'pending',
    requested_date: new Date(Date.now() - 45 * 60000).toISOString(),
    notes: 'Emergency Open Heart Surgery requirement. Rare O-Negative universal blood needed urgently.',
    town: 'Town A (Central District)',
    contact_phone: '+91 98765 11111'
  },
  {
    id: 'req-102',
    hospital_id: 'hosp-3',
    hospital_name: 'North Medical Zone General Hospital',
    patient_name: 'Marcus Vance',
    blood_group: 'B+',
    units_needed: 3,
    units_fulfilled: 3,
    urgency_level: 'urgent',
    status: 'completed',
    donor_id: 'dnr-1',
    donor_name: 'Sarah Connor',
    requested_date: new Date(Date.now() - 180 * 60000).toISOString(),
    completed_date: new Date(Date.now() - 30 * 60000).toISOString(),
    notes: 'Post-trauma care units.',
    town: 'Town B (North Medical Zone)',
    contact_phone: '+91 98765 22222'
  },
  {
    id: 'req-103',
    hospital_id: 'hosp-2',
    hospital_name: 'St. Mary Specialized Trauma Center',
    patient_name: 'David Miller',
    blood_group: 'A+',
    units_needed: 2,
    units_fulfilled: 0,
    urgency_level: 'routine',
    status: 'pending',
    requested_date: new Date(Date.now() - 360 * 60000).toISOString(),
    notes: 'Scheduled orthopedic procedure.',
    town: 'Town A (Central District)',
    contact_phone: '+91 98765 33333'
  }
];

export const INITIAL_DONORS: Donor[] = [
  {
    id: 'dnr-1',
    user_id: 'usr-donor-1',
    full_name: 'Sarah Connor',
    email: 'sarah.c@auradonation.org',
    phone: '+91 98765 00001',
    town: 'Town A (Central District)',
    blood_group: 'O-',
    weight_kg: 64,
    age: 29,
    medical_history: ['None', 'No chronic conditions'],
    is_verified: true,
    last_donation_date: '2026-04-10',
    is_available: true,
    verified_by_hospital: 'hosp-1',
    total_donations: 8,
    badge: 'Platinum',
    created_at: '2025-01-15T00:00:00Z'
  },
  {
    id: 'dnr-2',
    user_id: 'usr-donor-2',
    full_name: 'Dr. Robert Chen',
    email: 'robert.chen@auradonation.org',
    phone: '+91 98765 00002',
    town: 'Town B (North Medical Zone)',
    blood_group: 'O+',
    weight_kg: 78,
    age: 38,
    medical_history: ['None'],
    is_verified: true,
    last_donation_date: '2026-05-20',
    is_available: true,
    verified_by_hospital: 'hosp-3',
    total_donations: 14,
    badge: 'Hero',
    created_at: '2024-11-20T00:00:00Z'
  },
  {
    id: 'dnr-3',
    user_id: 'usr-donor-3',
    full_name: 'Aisha Patel',
    email: 'aisha.p@auradonation.org',
    phone: '+91 98765 00003',
    town: 'Town A (Central District)',
    blood_group: 'B+',
    weight_kg: 56,
    age: 24,
    medical_history: ['None'],
    is_verified: true,
    last_donation_date: '2026-06-01',
    is_available: true,
    verified_by_hospital: 'hosp-1',
    total_donations: 4,
    badge: 'Gold',
    created_at: '2025-03-01T00:00:00Z'
  }
];

export const INITIAL_ORGAN_QUEUE: OrganQueueItem[] = [
  {
    id: 'org-1',
    hospital_id: 'hosp-1',
    hospital_name: 'Apollo City Hospital & Organ Institute',
    patient_id: 'pt-101',
    patient_code: 'PT-9421-X',
    organ_type: 'kidney',
    blood_group: 'O-',
    hla_tissue_type: 'HLA-A*02, HLA-B*27, HLA-DRB1*04',
    urgency_score: 5,
    waiting_since: '2025-11-12',
    status: 'waiting'
  },
  {
    id: 'org-2',
    hospital_id: 'hosp-3',
    hospital_name: 'North Medical Zone General Hospital',
    patient_id: 'pt-102',
    patient_code: 'PT-8832-X',
    organ_type: 'heart',
    blood_group: 'A+',
    hla_tissue_type: 'HLA-A*01, HLA-B*08, HLA-DRB1*03',
    urgency_score: 4,
    waiting_since: '2026-02-04',
    status: 'waiting'
  },
  {
    id: 'org-3',
    hospital_id: 'hosp-1',
    hospital_name: 'Apollo City Hospital & Organ Institute',
    patient_id: 'pt-103',
    patient_code: 'PT-7649-X',
    organ_type: 'liver',
    blood_group: 'B+',
    hla_tissue_type: 'HLA-A*03, HLA-B*35, HLA-DRB1*11',
    urgency_score: 3,
    waiting_since: '2026-04-18',
    status: 'matched',
    compatible_donor_id: 'dnr-3',
    compatibility_score: 94
  }
];

export const INITIAL_CROSS_MATCHES: CrossTownMatch[] = [
  {
    id: 'ctm-1',
    request_id: 'req-101',
    organ_or_blood: 'blood',
    blood_group: 'O-',
    source_hospital_id: 'hosp-3',
    source_hospital_name: 'North Medical Zone General Hospital',
    source_town: 'Town B (North Medical Zone)',
    target_hospital_id: 'hosp-1',
    target_hospital_name: 'Apollo City Hospital & Organ Institute',
    target_town: 'Town A (Central District)',
    match_status: 'transport_initiated',
    doctor_confirmation_source: true,
    doctor_confirmation_target: true,
    transport_start_time: new Date(Date.now() - 15 * 60000).toISOString(),
    estimated_arrival_mins: 18,
    created_at: new Date(Date.now() - 25 * 60000).toISOString()
  }
];

export const INITIAL_DONATION_RECORDS: DonationRecord[] = [
  {
    id: 'don-rec-1',
    donor_id: 'dnr-1',
    hospital_id: 'hosp-1',
    hospital_name: 'Apollo City Hospital & Organ Institute',
    blood_group: 'O-',
    units_donated: 1,
    donation_date: '2026-04-10',
    next_eligible_date: '2026-07-10',
    status: 'completed',
    certificate_id: 'AURA-CERT-9941'
  },
  {
    id: 'don-rec-2',
    donor_id: 'dnr-1',
    hospital_id: 'hosp-2',
    hospital_name: 'St. Mary Specialized Trauma Center',
    blood_group: 'O-',
    units_donated: 1,
    donation_date: '2026-01-05',
    next_eligible_date: '2026-04-05',
    status: 'completed',
    certificate_id: 'AURA-CERT-8120'
  }
];
