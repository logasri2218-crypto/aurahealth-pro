import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/databaseService';
import type { BloodRequest, Donor } from '../../types';
import { BloodRequestForm } from '../../components/forms/BloodRequestForm';
import { Modal } from '../../components/common/Modal';
import { DonorCard } from '../../components/cards/DonorCard';
import { useNotification } from '../../store/NotificationContext';
import { EmergencyIcon } from '../../components/common/Icons';

export const SeekerDashboard: React.FC = () => {
  const { showToast } = useNotification();
  const [requests, setRequests] = useState<BloodRequest[]>(dbService.getBloodRequests({ includePendingApproval: true }));
  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  useEffect(() => {
    setRequests(dbService.getBloodRequests({ includePendingApproval: true }));
    return dbService.subscribe(() => {
      setRequests(dbService.getBloodRequests({ includePendingApproval: true }));
      setDonors(dbService.getDonors());
    });
  }, []);

  const handleContactDonor = (donor: Donor) => {
    showToast(
      'Contact Initiated',
      `Connecting you to ${donor.full_name} (${donor.phone}). Hospital notification sent.`,
      'info'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Blood Seeker Dashboard</h1>
          <p className="text-slate-500 text-sm font-mono mt-1">
            Track your open blood requests & search verified available donors
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 px-5 rounded-xl shadow-lg shadow-red-600/20 transition-all flex items-center gap-2"
        >
          <EmergencyIcon size={16} />
          <span>+ Create New Request</span>
        </button>
      </div>

      {/* Active Requests Tracker */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-900 text-base">Your Active & Past Requests</h3>
          <span className="text-xs font-mono text-slate-500">{requests.length} Total Logged</span>
        </div>

        <div className="space-y-3">
          {requests.map(r => (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-slate-200 hover:border-blue-400 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-lg text-slate-900">{r.blood_group}</span>
                  <span className="text-xs text-slate-500 font-mono">({r.units_needed} Units Needed)</span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-red-100 text-red-700 border border-red-200">
                    {r.urgency_level}
                  </span>
                  {r.is_approved === false ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
                      ⏳ Waiting Super Admin Approval
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                      🟢 Approved & Broadcasted
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 font-medium">
                  Patient: <span className="font-bold">{r.patient_name}</span> • {r.hospital_name}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    r.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-700'
                      : r.status === 'accepted'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {r.status.toUpperCase()}
                </span>
                {r.donor_name && (
                  <span className="text-xs font-mono text-slate-600 bg-white px-3 py-1 rounded-lg border">
                    Donor: {r.donor_name}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Donors Directory */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Available Donors Nearby</h2>
          <p className="text-slate-500 text-xs font-mono">Verified donors on standby in your town</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donors.map(d => (
            <DonorCard key={d.id} donor={d} onContact={handleContactDonor} />
          ))}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Post Emergency Blood Request"
        subtitle="Broadcast requirement to nearby donors and hospital networks"
        maxWidth="lg"
      >
        <BloodRequestForm
          hospitals={dbService.getHospitals()}
          onSuccess={() => setShowCreateModal(false)}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
};
