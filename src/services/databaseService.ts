import type { Hospital, BloodInventoryItem, BloodRequest, Donor, OrganQueueItem, CrossTownMatch, AppNotification, DonationRecord, BloodGroup, OrganType, UrgencyLevel } from '../types';
import {
  INITIAL_HOSPITALS,
  INITIAL_BLOOD_INVENTORY,
  INITIAL_BLOOD_REQUESTS,
  INITIAL_DONORS,
  INITIAL_ORGAN_QUEUE,
  INITIAL_CROSS_MATCHES,
  INITIAL_DONATION_RECORDS
} from './mockData';
import { supabase, isSupabaseConfigured } from '../config/supabase';
import { fetchTamilNaduHospitalsFromAPI } from './overpassService';

const STORAGE_KEYS = {
  HOSPITALS: 'aura_hospitals_v3',
  INVENTORY: 'aura_inventory_v1',
  REQUESTS: 'aura_requests_v1',
  DONORS: 'aura_donors_v1',
  ORGAN_QUEUE: 'aura_organ_queue_v1',
  CROSS_MATCHES: 'aura_cross_matches_v1',
  NOTIFICATIONS: 'aura_notifications_v1',
  DONATION_RECORDS: 'aura_donations_v1'
};

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

class DatabaseService {
  private hospitals: Hospital[] = loadStorage(STORAGE_KEYS.HOSPITALS, INITIAL_HOSPITALS);
  private inventory: BloodInventoryItem[] = loadStorage(STORAGE_KEYS.INVENTORY, INITIAL_BLOOD_INVENTORY);
  private requests: BloodRequest[] = loadStorage(STORAGE_KEYS.REQUESTS, INITIAL_BLOOD_REQUESTS);
  private donors: Donor[] = loadStorage(STORAGE_KEYS.DONORS, INITIAL_DONORS);
  private organQueue: OrganQueueItem[] = loadStorage(STORAGE_KEYS.ORGAN_QUEUE, INITIAL_ORGAN_QUEUE);
  private crossMatches: CrossTownMatch[] = loadStorage(STORAGE_KEYS.CROSS_MATCHES, INITIAL_CROSS_MATCHES);
  private donationRecords: DonationRecord[] = loadStorage(STORAGE_KEYS.DONATION_RECORDS, INITIAL_DONATION_RECORDS);
  private notifications: AppNotification[] = loadStorage(STORAGE_KEYS.NOTIFICATIONS, [
    {
      id: 'notif-1',
      type: 'blood_request',
      title: '🔴 CRITICAL: O- Negative Blood Needed',
      message: 'Apollo City Hospital urgently requires 4 units of O- blood for emergency heart surgery.',
      is_read: false,
      created_at: new Date(Date.now() - 30 * 60000).toISOString()
    },
    {
      id: 'notif-2',
      type: 'organ_match',
      title: '🟣 Organ Match Alert: Kidney Candidate',
      message: 'High HLA tissue match found (94%) for patient PT-7649-X.',
      is_read: false,
      created_at: new Date(Date.now() - 120 * 60000).toISOString()
    }
  ]);

  private listeners: (() => void)[] = [];

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  // --- Hospitals & Inventory ---
  public getHospitals(): Hospital[] {
    return this.hospitals;
  }

  public async getHospitalsAsync(town: string = 'Chennai'): Promise<{ hospitals: Hospital[]; apiError: string | null }> {
    // 1. Query Supabase only if real API key is configured
    if (isSupabaseConfigured) {
      try {
        const { data: dbHospitals, error } = await supabase.from('hospitals').select('*');
        if (!error && dbHospitals && dbHospitals.length > 0) {
          this.hospitals = dbHospitals as Hospital[];
          saveStorage(STORAGE_KEYS.HOSPITALS, this.hospitals);
          this.notify();
          return { hospitals: this.hospitals, apiError: null };
        }
      } catch (err) {}
    }

    // 2. Query OpenStreetMap API for dynamic district nodes
    try {
      const result = await fetchTamilNaduHospitalsFromAPI(town);
      if (result.hospitals && result.hospitals.length > 0) {
        // Merge OSM hospitals with local hospitals avoiding duplicate IDs
        const existingIds = new Set(this.hospitals.map(h => h.id));
        const newNodes = result.hospitals.filter(h => !existingIds.has(h.id));
        if (newNodes.length > 0) {
          this.hospitals = [...newNodes, ...this.hospitals];
          saveStorage(STORAGE_KEYS.HOSPITALS, this.hospitals);
          this.notify();
        }
      }
    } catch (err) {}

    return { hospitals: this.hospitals, apiError: null };
  }


  public getHospitalById(id: string): Hospital | undefined {
    return this.hospitals.find(h => h.id === id);
  }

  public getBloodInventory(hospitalId?: string): BloodInventoryItem[] {
    if (hospitalId) {
      return this.inventory.filter(i => i.hospital_id === hospitalId);
    }
    return this.inventory;
  }

  public updateBloodStock(hospitalId: string, bloodGroup: BloodGroup, unitsDelta: number): BloodInventoryItem {
    let item = this.inventory.find(i => i.hospital_id === hospitalId && i.blood_group === bloodGroup);
    if (!item) {
      item = {
        id: `inv-${Date.now()}`,
        hospital_id: hospitalId,
        blood_group: bloodGroup,
        units_available: Math.max(0, unitsDelta),
        units_reserved: 0,
        expiry_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        last_updated: new Date().toISOString()
      };
      this.inventory.push(item);
    } else {
      item.units_available = Math.max(0, item.units_available + unitsDelta);
      item.last_updated = new Date().toISOString();
    }

    // Save to local storage
    saveStorage(STORAGE_KEYS.INVENTORY, this.inventory);

    // Save to Supabase (Background sync)
    supabase.from('blood_inventory').upsert([
      {
        hospital_id: hospitalId,
        blood_group: bloodGroup,
        units_available: item.units_available,
        last_updated: item.last_updated
      }
    ]).then(({ error }) => {
      if (error) console.warn('Supabase inventory sync note:', error.message);
    });

    this.notify();
    return item;
  }

  // --- Blood Requests ---
  public getBloodRequests(): BloodRequest[] {
    return this.requests;
  }

  public createBloodRequest(data: Omit<BloodRequest, 'id' | 'requested_date' | 'status' | 'units_fulfilled'>): BloodRequest {
    const newReq: BloodRequest = {
      ...data,
      id: `req-${Date.now()}`,
      requested_date: new Date().toISOString(),
      status: 'pending',
      units_fulfilled: 0
    };
    this.requests.unshift(newReq);
    saveStorage(STORAGE_KEYS.REQUESTS, this.requests);

    // Save to Supabase
    supabase.from('blood_requests').insert([
      {
        patient_name: newReq.patient_name,
        hospital_name: newReq.hospital_name,
        blood_group: newReq.blood_group,
        units_needed: newReq.units_needed,
        urgency_level: newReq.urgency_level,
        status: newReq.status,
        town: newReq.town,
        contact_phone: newReq.contact_phone
      }
    ]).then(({ error }) => {
      if (error) console.warn('Supabase request sync note:', error.message);
    });

    // Trigger Notification
    this.addNotification({
      type: 'blood_request',
      title: `${newReq.urgency_level === 'critical' ? '🔴 CRITICAL' : '🚨 URGENT'}: ${newReq.blood_group} Blood Needed`,
      message: `${newReq.hospital_name} requested ${newReq.units_needed} units of ${newReq.blood_group} blood in ${newReq.town}.`,
      is_read: false
    });

    this.notify();
    return newReq;
  }

  public acceptBloodRequest(requestId: string, donorId: string, donorName: string) {
    const req = this.requests.find(r => r.id === requestId);
    if (req) {
      req.status = 'accepted';
      req.donor_id = donorId;
      req.donor_name = donorName;
      req.units_fulfilled = Math.min(req.units_needed, req.units_fulfilled + 1);
      saveStorage(STORAGE_KEYS.REQUESTS, this.requests);

      // Update Supabase
      supabase.from('blood_requests').update({ status: 'accepted' }).eq('id', requestId).then();

      this.addNotification({
        type: 'status_update',
        title: '✅ Donor Matched & Accepted',
        message: `${donorName} agreed to donate ${req.blood_group} for request at ${req.hospital_name}.`,
        is_read: false
      });

      this.notify();
    }
  }

  // --- Donors ---
  public getDonors(): Donor[] {
    return this.donors;
  }

  public registerDonor(donorData: Omit<Donor, 'id' | 'created_at' | 'total_donations' | 'badge'>): Donor {
    const newDonor: Donor = {
      ...donorData,
      id: `dnr-${Date.now()}`,
      created_at: new Date().toISOString(),
      total_donations: 0,
      badge: 'Silver'
    };
    this.donors.unshift(newDonor);
    saveStorage(STORAGE_KEYS.DONORS, this.donors);

    // Save to Supabase users and donors tables
    if (isSupabaseConfigured && newDonor.email) {
      supabase.from('users').upsert({
        email: newDonor.email,
        full_name: newDonor.full_name,
        role: 'donor',
        phone_number: newDonor.phone || '+91 98765 43210',
        town: newDonor.town,
        updated_at: new Date().toISOString()
      }, { onConflict: 'email' }).then(({ error }) => {
        if (error) console.warn('Supabase public.users upsert note:', error.message);
        else console.log('Successfully stored donor user in Supabase public.users');
      });

      supabase.from('donors').insert([
        {
          blood_group: newDonor.blood_group,
          weight_kg: newDonor.weight_kg,
          age: newDonor.age,
          medical_history: newDonor.medical_history,
          is_verified: newDonor.is_verified,
          is_available: newDonor.is_available,
          total_donations: newDonor.total_donations,
          badge: newDonor.badge
        }
      ]).then(({ error }) => {
        if (error) console.warn('Supabase public.donors insert note:', error.message);
      });
    }

    this.addNotification({
      type: 'status_update',
      title: '🎉 Welcome New Life Saver!',
      message: `${newDonor.full_name} (${newDonor.blood_group}) registered as an active donor in ${newDonor.town}.`,
      is_read: false
    });

    this.notify();
    return newDonor;
  }

  public toggleDonorAvailability(donorId: string): boolean {
    const dnr = this.donors.find(d => d.id === donorId);
    if (dnr) {
      dnr.is_available = !dnr.is_available;
      saveStorage(STORAGE_KEYS.DONORS, this.donors);
      this.notify();
      return dnr.is_available;
    }
    return false;
  }

  // --- Organ Queue & Cross Matches ---
  public getOrganQueue(): OrganQueueItem[] {
    return this.organQueue;
  }

  public addOrganQueueCandidate(candidate: Omit<OrganQueueItem, 'id' | 'status' | 'waiting_since'>): OrganQueueItem {
    const newItem: OrganQueueItem = {
      ...candidate,
      id: `org-${Date.now()}`,
      status: 'waiting',
      waiting_since: new Date().toISOString().split('T')[0]
    };
    this.organQueue.unshift(newItem);
    saveStorage(STORAGE_KEYS.ORGAN_QUEUE, this.organQueue);

    // Save to Supabase (Restricted table)
    supabase.from('organ_queue').insert([
      {
        patient_code: newItem.patient_code,
        organ_type: newItem.organ_type,
        blood_group: newItem.blood_group,
        hla_tissue_type: newItem.hla_tissue_type,
        urgency_score: newItem.urgency_score
      }
    ]).then(({ error }) => {
      if (error) console.warn('Supabase organ queue sync note:', error.message);
    });

    this.notify();
    return newItem;
  }

  public getCrossTownMatches(): CrossTownMatch[] {
    return this.crossMatches;
  }

  public createCrossTownMatch(
    requestId: string,
    organOrBlood: 'blood' | 'organ',
    bloodGroup: BloodGroup,
    sourceHospId: string,
    targetHospId: string,
    organType?: OrganType
  ): CrossTownMatch {
    const source = this.hospitals.find(h => h.id === sourceHospId);
    const target = this.hospitals.find(h => h.id === targetHospId);

    const match: CrossTownMatch = {
      id: `ctm-${Date.now()}`,
      request_id: requestId,
      organ_or_blood: organOrBlood,
      organ_type: organType,
      blood_group: bloodGroup,
      source_hospital_id: sourceHospId,
      source_hospital_name: source?.name || 'Source Hospital',
      source_town: source?.town || 'Town B',
      target_hospital_id: targetHospId,
      target_hospital_name: target?.name || 'Target Hospital',
      target_town: target?.town || 'Town A',
      match_status: 'pending_confirmation',
      doctor_confirmation_source: true,
      doctor_confirmation_target: false,
      estimated_arrival_mins: 25,
      created_at: new Date().toISOString()
    };
    this.crossMatches.unshift(match);
    saveStorage(STORAGE_KEYS.CROSS_MATCHES, this.crossMatches);

    this.addNotification({
      type: 'organ_match',
      title: '⚡ Cross-Town Transport Initiated',
      message: `Cross-hospital match created between ${match.source_hospital_name} and ${match.target_hospital_name}. Waiting target doctor clearance.`,
      is_read: false
    });

    this.notify();
    return match;
  }

  public confirmCrossTownDoctorApproval(matchId: string, targetDoctor: boolean) {
    const match = this.crossMatches.find(m => m.id === matchId);
    if (match) {
      if (targetDoctor) match.doctor_confirmation_target = true;
      if (match.doctor_confirmation_source && match.doctor_confirmation_target) {
        match.match_status = 'transport_initiated';
        match.transport_start_time = new Date().toISOString();
      }
      saveStorage(STORAGE_KEYS.CROSS_MATCHES, this.crossMatches);

      this.addNotification({
        type: 'alert',
        title: '🚑 Transport Approved by Both Medical Leads',
        message: `High-priority dispatch authorized from ${match.source_town} to ${match.target_town}. ETA: ${match.estimated_arrival_mins} mins.`,
        is_read: false
      });

      this.notify();
    }
  }

  // --- Notifications ---
  public getNotifications(): AppNotification[] {
    return this.notifications;
  }

  public addNotification(notif: Omit<AppNotification, 'id' | 'created_at'>) {
    const item: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    this.notifications.unshift(item);
    saveStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    this.notify();
  }

  public markNotificationAsRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.is_read = true;
      saveStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
      this.notify();
    }
  }

  // --- Donation Records ---
  public getDonationRecords(donorId?: string): DonationRecord[] {
    if (donorId) {
      return this.donationRecords.filter(r => r.donor_id === donorId);
    }
    return this.donationRecords;
  }
}

export const dbService = new DatabaseService();
