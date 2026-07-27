import React, { useState, useEffect } from 'react';
import type { Hospital, Donor, BloodRequest, OrganQueueItem } from '../../types';
import { dbService } from '../../services/databaseService';

interface SuperAdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ onNavigate }) => {
  const [hospitals, setHospitals] = useState<Hospital[]>(dbService.getHospitals());
  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [requests, setRequests] = useState<BloodRequest[]>(dbService.getBloodRequests());
  const [organQueue, setOrganQueue] = useState<OrganQueueItem[]>(dbService.getOrganQueue());
  const [activeTab, setActiveTab] = useState<'overview' | 'hospitals' | 'donors' | 'requests' | 'organ_queue'>('overview');

  useEffect(() => {
    return dbService.subscribe(() => {
      setHospitals(dbService.getHospitals());
      setDonors(dbService.getDonors());
      setRequests(dbService.getBloodRequests());
      setOrganQueue(dbService.getOrganQueue());
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Super Admin Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-emerald-700/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs px-3 py-1 rounded-full border border-emerald-400/30 uppercase tracking-widest">
              👑 Master Super Admin Portal
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-3">Tamil Nadu Healthcare Control Center</h1>
          <p className="text-slate-300 text-xs mt-1 font-mono">
            Full system override authority across all regional hospital nodes, donors, and organ transplant queues.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/hospitals')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
          >
            + Add New Hospital Node
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 font-bold text-xs">
        {[
          { id: 'overview', label: '📊 Network Overview' },
          { id: 'hospitals', label: `🏥 Hospitals (${hospitals.length})` },
          { id: 'donors', label: `🩸 Donors (${donors.length})` },
          { id: 'requests', label: `🚨 Blood Requests (${requests.length})` },
          { id: 'organ_queue', label: `🧬 Organ Queue (${organQueue.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Total Hospitals</span>
            <p className="text-3xl font-extrabold text-slate-900">{hospitals.length}</p>
            <span className="text-[11px] text-emerald-600 font-semibold">100% Verified Nodes</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Registered Donors</span>
            <p className="text-3xl font-extrabold text-rose-600">{donors.length}</p>
            <span className="text-[11px] text-slate-500 font-mono">Active across 19 TN Districts</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Active Blood Requests</span>
            <p className="text-3xl font-extrabold text-amber-600">{requests.length}</p>
            <span className="text-[11px] text-amber-700 font-semibold">Live Emergency Pipeline</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Organ Queue Candidates</span>
            <p className="text-3xl font-extrabold text-purple-600">{organQueue.length}</p>
            <span className="text-[11px] text-purple-700 font-semibold">HLA Tissue Matched</span>
          </div>
        </div>
      )}

      {activeTab === 'hospitals' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Hospital Name</th>
                <th className="py-3 px-2">District</th>
                <th className="py-3 px-2">ICU Beds</th>
                <th className="py-3 px-2">Blood Bank</th>
                <th className="py-3 px-2">Organ Center</th>
                <th className="py-3 px-2">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hospitals.map(h => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{h.name}</td>
                  <td className="py-3 px-2 text-slate-600">{h.town}</td>
                  <td className="py-3 px-2 font-extrabold text-emerald-600">{h.icu_beds_available} Beds</td>
                  <td className="py-3 px-2">{h.blood_bank_available ? '✅ Yes' : '❌ No'}</td>
                  <td className="py-3 px-2">{h.organ_center_available ? '✅ Yes' : '❌ No'}</td>
                  <td className="py-3 px-2 text-slate-500">{h.emergency_phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'donors' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Full Name</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">District</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2">Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {donors.map(d => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{d.full_name}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{d.blood_group}</td>
                  <td className="py-3 px-2 text-slate-600">{d.town}</td>
                  <td className="py-3 px-2">{d.is_available ? '🟢 Available' : '🔴 Unavailable'}</td>
                  <td className="py-3 px-2 font-bold text-amber-600">{d.badge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Patient Code</th>
                <th className="py-3 px-2">Hospital</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">Units</th>
                <th className="py-3 px-2">Urgency</th>
                <th className="py-3 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{r.patient_name}</td>
                  <td className="py-3 px-2 text-slate-600">{r.hospital_name}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{r.blood_group}</td>
                  <td className="py-3 px-2">{r.units_needed} Units</td>
                  <td className="py-3 px-2 font-bold text-red-600 uppercase">{r.urgency_level}</td>
                  <td className="py-3 px-2 capitalize">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'organ_queue' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Patient Code</th>
                <th className="py-3 px-2">Organ Type</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">HLA Typing</th>
                <th className="py-3 px-2">Urgency Score</th>
                <th className="py-3 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {organQueue.map(o => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-purple-900">{o.patient_code}</td>
                  <td className="py-3 px-2 font-bold capitalize text-slate-900">{o.organ_type}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{o.blood_group}</td>
                  <td className="py-3 px-2 text-slate-500">{o.hla_tissue_type}</td>
                  <td className="py-3 px-2 font-bold text-amber-600">Level {o.urgency_score}</td>
                  <td className="py-3 px-2 capitalize">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
