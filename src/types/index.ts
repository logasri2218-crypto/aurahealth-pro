export type UserRole = 'public' | 'donor' | 'seeker' | 'hospital_admin' | 'organ_coordinator' | 'super_admin';


export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UrgencyLevel = 'routine' | 'urgent' | 'critical';

export type RequestStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export type OrganType = 'kidney' | 'liver' | 'heart' | 'lung' | 'pancreas';

export type OrganQueueStatus = 'waiting' | 'matched' | 'transplanted' | 'deceased';

export type CrossMatchStatus = 'pending_confirmation' | 'approved' | 'transport_initiated' | 'completed';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone_number?: string;
  town: string;
  is_approved?: boolean;
  created_at: string;
}

export interface Donor {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  town: string;
  blood_group: BloodGroup;
  weight_kg: number;
  age: number;
  medical_history: string[];
  is_verified: boolean;
  last_donation_date?: string;
  is_available: boolean;
  verified_by_hospital?: string;
  total_donations: number;
  badge: 'Silver' | 'Gold' | 'Platinum' | 'Hero';
  created_at: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  town: string;
  phone: string;
  email: string;
  blood_bank_available: boolean;
  organ_center_available: boolean;
  icu_available: boolean;
  icu_beds_available: number;
  is_verified: boolean;
  admin_user_id: string;
  rating: number;
  reviews_count: number;
  emergency_phone: string;
  image?: string;
}

export interface BloodInventoryItem {
  id: string;
  hospital_id: string;
  blood_group: BloodGroup;
  units_available: number;
  units_reserved: number;
  expiry_date: string;
  last_updated: string;
}

export interface BloodRequest {
  id: string;
  hospital_id: string;
  hospital_name: string;
  patient_id?: string;
  patient_code?: string;
  patient_name: string;
  blood_group: BloodGroup;
  units_needed: number;
  units_fulfilled: number;
  urgency_level: UrgencyLevel;
  urgency?: UrgencyLevel;
  status: RequestStatus;
  is_approved?: boolean;
  donor_id?: string;
  donor_name?: string;
  requested_date: string;
  completed_date?: string;
  notes?: string;
  town: string;
  contact_phone: string;
}

export interface DonationRecord {
  id: string;
  donor_id: string;
  hospital_id: string;
  hospital_name: string;
  blood_group: BloodGroup;
  units_donated: number;
  donation_date: string;
  next_eligible_date: string;
  status: 'completed' | 'cancelled';
  certificate_id: string;
}

export interface Patient {
  id: string;
  hospital_id: string;
  masked_patient_code: string; // PII encrypted hash
  blood_group: BloodGroup;
  age: number;
  medical_condition: string;
  is_active: boolean;
  created_at: string;
}

export interface OrganQueueItem {
  id: string;
  hospital_id: string;
  hospital_name: string;
  patient_id: string;
  patient_code: string;
  patient_name?: string;
  age?: number;
  organ_type: OrganType;
  blood_group: BloodGroup;
  hla_tissue_type: string; // Encrypted tissue string
  urgency_score: number; // 1 to 5
  waiting_since: string;
  status: OrganQueueStatus;
  is_approved?: boolean;
  compatible_donor_id?: string;
  compatibility_score?: number; // percentage
}

export interface OrganDonorPledge {
  id: string;
  donor_id: string;
  donor_name: string;
  hospital_id: string;
  organ_type: OrganType;
  donor_status: 'pledged' | 'active' | 'used';
  medical_clearance: string;
  compatibility_score: number;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id?: string;
  hospital_id?: string;
  type: 'blood_request' | 'organ_match' | 'status_update' | 'alert';
  title: string;
  message: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface CrossTownMatch {
  id: string;
  request_id: string;
  organ_or_blood: 'blood' | 'organ';
  organ_type?: OrganType;
  blood_group: BloodGroup;
  source_hospital_id: string;
  source_hospital_name: string;
  source_town: string;
  target_hospital_id: string;
  target_hospital_name: string;
  target_town: string;
  match_status: CrossMatchStatus;
  doctor_confirmation_source: boolean;
  doctor_confirmation_target: boolean;
  transport_start_time?: string;
  estimated_arrival_mins: number;
  created_at: string;
}
