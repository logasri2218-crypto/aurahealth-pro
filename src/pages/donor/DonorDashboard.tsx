import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { dbService } from '../../services/databaseService';
import type { BloodRequest, DonationRecord } from '../../types';
import { StatCard } from '../../components/cards/StatCard';
import { PatientRequestCard } from '../../components/cards/PatientRequestCard';
import { useNotification } from '../../store/NotificationContext';
import { BloodDropIcon, VerifiedIcon, ClockIcon, ShieldIcon, CheckIcon } from '../../components/common/Icons';

export const DonorDashboard: React.FC = () => {
  const { currentDonorProfile } = useAuth();
  const { showToast } = useNotification();
  const [requests, setRequests] = useState<BloodRequest[]>(dbService.getBloodRequests());
  const [records, setRecords] = useState<DonationRecord[]>([]);
  const [isAvailable, setIsAvailable] = useState<boolean>(currentDonorProfile?.is_available ?? true);

  useEffect(() => {
    if (currentDonorProfile) {
      setRecords(dbService.getDonationRecords(currentDonorProfile.id));
    }
    return dbService.subscribe(() => {
      setRequests(dbService.getBloodRequests());
      if (currentDonorProfile) {
        setRecords(dbService.getDonationRecords(currentDonorProfile.id));
      }
    });
  }, [currentDonorProfile]);

  const handleToggleAvailability = () => {
    if (currentDonorProfile) {
      const nextState = dbService.toggleDonorAvailability(currentDonorProfile.id);
      setIsAvailable(nextState);
      showToast(
        'Availability Status Updated',
        nextState ? 'You are now marked AVAILABLE for urgent blood alerts.' : 'Status set to STANDBY.',
        nextState ? 'success' : 'info'
      );
    }
  };

  const handleAcceptRequest = (req: BloodRequest) => {
    if (currentDonorProfile) {
      dbService.acceptBloodRequest(req.id, currentDonorProfile.id, currentDonorProfile.full_name);
      showToast('Pledge Confirmed', `Thank you! Hospital notified for ${req.blood_group} request.`, 'success');
    }
  };

  if (!currentDonorProfile) {
    return <div className="p-8 text-center">Loading donor profile...</div>;
  }

  // Filter requests matching donor's blood group or universal O-
  const matchingRequests = requests.filter(
    r => r.blood_group === currentDonorProfile.blood_group || r.blood_group === 'O-'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#0A5FBF] to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome Back, {currentDonorProfile.full_name} 👋
            </h1>
            <VerifiedIcon size={22} className="text-[#0EA5E9]" />
          </div>
          <p className="text-xs text-blue-200 font-mono">
            {currentDonorProfile.blood_group} Donor • {currentDonorProfile.town} • Badge: {currentDonorProfile.badge} Hero
          </p>
        </div>

        {/* Availability Toggle Box */}
        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono text-blue-200 block uppercase font-bold">
              Dispatch Availability
            </span>
            <span className="text-sm font-bold">
              {isAvailable ? '🟢 Active & Ready' : '🔴 Standby'}
            </span>
          </div>

          <button
            onClick={handleToggleAvailability}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isAvailable
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
            }`}
          >
            {isAvailable ? 'Set Standby' : 'Set Available'}
          </button>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Donations"
          value={currentDonorProfile.total_donations}
          subtitle="350 ml Whole Blood Units"
          badgeText="Platinum Level"
          badgeType="success"
          icon={<BloodDropIcon className="text-red-500" size={20} />}
        />

        <StatCard
          title="Lives Saved"
          value={currentDonorProfile.total_donations * 3}
          subtitle="Impact calculation"
          badgeText="+3 this year"
          badgeType="info"
          icon="❤️"
        />

        <StatCard
          title="Next Eligible Date"
          value="Eligible Now"
          subtitle="Last donation: Apr 10, 2026"
          badgeText="Ready"
          badgeType="success"
          icon={<ClockIcon className="text-emerald-600" size={20} />}
        />

        <StatCard
          title="Donor Rating"
          value="5.0 ★"
          subtitle="Verified by Apollo Hospital"
          badgeText="Certified"
          badgeType="success"
          icon={<ShieldIcon className="text-blue-600" size={20} />}
        />
      </div>

      {/* Requests Matching Your Blood Type */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Requests Matching Your Blood Type ({currentDonorProfile.blood_group})
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Patients in {currentDonorProfile.town} urgently needing compatible donors
            </p>
          </div>
          <span className="text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full border border-red-200 font-mono">
            {matchingRequests.length} Requests Match
          </span>
        </div>

        {matchingRequests.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            No active emergency requests matching your blood type right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchingRequests.map(req => (
              <PatientRequestCard key={req.id} request={req} onDonate={handleAcceptRequest} />
            ))}
          </div>
        )}
      </div>

      {/* Donation History Timeline */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Donation History & Certificates</h3>
            <p className="text-xs text-slate-500 font-mono">Official verification records</p>
          </div>
          <button
            onClick={() => showToast('Certificate Downloaded', 'PDF Donor Certificate exported to downloads', 'success')}
            className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0A5FBF] text-xs font-semibold rounded-xl border border-blue-200"
          >
            📄 Export Certificate
          </button>
        </div>

        {records.length === 0 ? (
          <p className="text-xs text-slate-500">No past donation records logged yet.</p>
        ) : (
          <div className="space-y-4">
            {records.map(rec => (
              <div
                key={rec.id}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200/80 hover:border-blue-300 transition-all text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{rec.hospital_name}</h4>
                    <p className="text-slate-500 font-mono">
                      {rec.donation_date} • {rec.units_donated} Unit ({rec.blood_group})
                    </p>
                  </div>
                </div>

                <span className="font-mono text-slate-400 text-[11px] bg-white px-2.5 py-1 rounded border border-slate-200">
                  ID: {rec.certificate_id}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
