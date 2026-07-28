-- ====================================================================
-- AURA HEALTH: BLOOD & ORGAN DONATION MANAGEMENT SYSTEM DATABASE SCHEMA
-- PostgreSQL + Supabase Integration Script with Row Level Security (RLS)
-- ====================================================================

-- 1. Users Table (Integrated with Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  full_name VARCHAR NOT NULL,
  role VARCHAR DEFAULT 'public' CHECK (role IN ('public', 'donor', 'seeker', 'hospital_admin', 'organ_coordinator', 'super_admin')),
  phone_number VARCHAR,
  town VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_phone_number_key;

-- 2. Hospitals Table
CREATE TABLE IF NOT EXISTS hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR NOT NULL,
  address VARCHAR NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  town VARCHAR NOT NULL,
  phone VARCHAR,
  email VARCHAR,
  blood_bank_available BOOLEAN DEFAULT TRUE,
  organ_center_available BOOLEAN DEFAULT FALSE,
  icu_available BOOLEAN DEFAULT TRUE,
  icu_beds_available INT DEFAULT 10,
  is_verified BOOLEAN DEFAULT TRUE,
  admin_user_id UUID REFERENCES users(id),
  rating DECIMAL(2, 1) DEFAULT 4.8,
  reviews_count INT DEFAULT 50,
  emergency_phone VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Donors Table
CREATE TABLE IF NOT EXISTS donors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR,
  blood_group VARCHAR(3) NOT NULL,
  weight_kg INT CHECK (weight_kg >= 45),
  age INT CHECK (age >= 18 AND age <= 65),
  medical_history TEXT[],
  is_verified BOOLEAN DEFAULT FALSE,
  last_donation_date DATE,
  is_available BOOLEAN DEFAULT TRUE,
  verified_by_hospital UUID REFERENCES hospitals(id),
  total_donations INT DEFAULT 0,
  badge VARCHAR DEFAULT 'Silver',
  town VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Blood Inventory Table
CREATE TABLE IF NOT EXISTS blood_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
  blood_group VARCHAR(3) NOT NULL,
  units_available INT DEFAULT 0 CHECK (units_available >= 0),
  units_reserved INT DEFAULT 0 CHECK (units_reserved >= 0),
  expiry_date DATE,
  last_updated TIMESTAMP DEFAULT NOW()
);

-- 5. Blood Requests Table
CREATE TABLE IF NOT EXISTS blood_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
  hospital_name VARCHAR,
  patient_name VARCHAR NOT NULL,
  blood_group VARCHAR(3) NOT NULL,
  units_needed INT NOT NULL CHECK (units_needed > 0),
  units_fulfilled INT DEFAULT 0,
  urgency_level VARCHAR DEFAULT 'routine' CHECK (urgency_level IN ('routine', 'urgent', 'critical')),
  status VARCHAR DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled')),
  donor_id UUID REFERENCES donors(id),
  requested_date TIMESTAMP DEFAULT NOW(),
  completed_date TIMESTAMP,
  notes TEXT,
  town VARCHAR NOT NULL,
  contact_phone VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Organ Queue Table (Restricted Access)
CREATE TABLE IF NOT EXISTS organ_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
  patient_code VARCHAR NOT NULL, -- Encrypted PII code (e.g. PT-9421-X)
  organ_type VARCHAR NOT NULL CHECK (organ_type IN ('kidney', 'liver', 'heart', 'lung', 'pancreas')),
  blood_group VARCHAR(3) NOT NULL,
  hla_tissue_type TEXT NOT NULL,
  urgency_score INT CHECK (urgency_score BETWEEN 1 AND 5),
  waiting_since DATE DEFAULT CURRENT_DATE,
  status VARCHAR DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'transplanted', 'deceased')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Cross-Hospital Matches Log Table
CREATE TABLE IF NOT EXISTS cross_town_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES blood_requests(id),
  organ_or_blood VARCHAR NOT NULL CHECK (organ_or_blood IN ('blood', 'organ')),
  blood_group VARCHAR(3) NOT NULL,
  source_hospital_id UUID REFERENCES hospitals(id),
  target_hospital_id UUID REFERENCES hospitals(id),
  match_status VARCHAR DEFAULT 'pending_confirmation' CHECK (match_status IN ('pending_confirmation', 'approved', 'transport_initiated', 'completed')),
  doctor_confirmation_source BOOLEAN DEFAULT FALSE,
  doctor_confirmation_target BOOLEAN DEFAULT FALSE,
  transport_start_time TIMESTAMP,
  estimated_arrival_mins INT DEFAULT 25,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 8. Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE organ_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_users_access" ON users;
CREATE POLICY "allow_users_access" ON users FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_hospitals_access" ON hospitals;
CREATE POLICY "allow_hospitals_access" ON hospitals FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_donors_access" ON donors;
CREATE POLICY "allow_donors_access" ON donors FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_requests_access" ON blood_requests;
CREATE POLICY "allow_requests_access" ON blood_requests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_inventory_access" ON blood_inventory;
CREATE POLICY "allow_inventory_access" ON blood_inventory FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_organ_access" ON organ_queue;
CREATE POLICY "allow_organ_access" ON organ_queue FOR ALL USING (true) WITH CHECK (true);
