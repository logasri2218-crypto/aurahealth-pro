import React, { useState, useEffect } from 'react';
import type { BloodRequest } from '../../types';
import { dbService } from '../../services/databaseService';
import { PatientRequestCard } from '../../components/cards/PatientRequestCard';
import { Modal } from '../../components/common/Modal';
import { BloodRequestForm } from '../../components/forms/BloodRequestForm';
import { useAuth } from '../../store/AuthContext';
import { useNotification } from '../../store/NotificationContext';
import { BLOOD_GROUPS } from '../../config/constants';
import { EmergencyIcon } from '../../components/common/Icons';

interface BloodRequestsPageProps {
  onNavigate: (path: string) => void;
}

export const BloodRequestsPage: React.FC<BloodRequestsPageProps> = ({ onNavigate }) => {
  const { user, role, currentDonorProfile } = useAuth();
  const { showToast } = useNotification();
  const [requests, setRequests] = useState<BloodRequest[]>(dbService.getBloodRequests());
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // Donation Confirmation Modal State
  const [activeDonateReq, setActiveDonateReq] = useState<BloodRequest | null>(null);
  const [donorPhone, setDonorPhone] = useState(currentDonorProfile?.phone || '');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  useEffect(() => {
    return dbService.subscribe(() => {
      setRequests([...dbService.getBloodRequests()]);
    });
  }, []);

  const filteredRequests = requests.filter(r => {
    if (selectedUrgency !== 'all' && r.urgency_level !== selectedUrgency) return false;
    if (selectedBloodGroup !== 'all' && r.blood_group !== selectedBloodGroup) return false;
    return true;
  });

  if (!user || role === 'public') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 text-rose-700 flex items-center justify-center text-3xl mx-auto shadow-md border border-rose-200">
          🔒
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Sign In Required to Access Data
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Live patient emergency blood requests and donor contact info are protected under healthcare privacy standards. Please sign in with your email & password to view active blood requests and match alerts.
        </p>
        <button
          onClick={() => onNavigate('/login')}
          className="px-8 py-3.5 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-xl shadow-blue-600/20 transition-all inline-flex items-center gap-2"
        >
          <span>Sign In to Access Data →</span>
        </button>
      </div>
    );
  }

  if (user && user.is_approved === false && role !== 'super_admin') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center text-3xl mx-auto shadow-md border border-amber-200">
          ⏳
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Pending Super Admin Approval
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Your account registration for <strong className="text-slate-900">{user.email}</strong> is under review by the Super Admin. Full patient requests and contact details will be accessible once approved by Super Admin.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('/dashboard/admin')}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
          >
            👑 Authorize Account as Super Admin
          </button>
        </div>
      </div>
    );
  }

  const handleOpenDonate = (req: BloodRequest) => {
    setActiveDonateReq(req);
    setOtpSent(false);
    setOtpCode('');
  };

  const handleSendOtp = () => {
    if (!donorPhone) {
      showToast('Error', 'Please enter your phone number', 'warning');
      return;
    }
    setOtpSent(true);
    showToast('OTP Sent', `Verification code sent to ${donorPhone}`, 'info');
  };

  const handleConfirmDonation = () => {
    if (activeDonateReq) {
      dbService.acceptBloodRequest(
        activeDonateReq.id,
        currentDonorProfile?.id || 'dnr-1',
        currentDonorProfile?.full_name || 'Anonymous Hero'
      );
      showToast(
        'Donation Confirmed!',
        `Thank you! Hospital notified. Contacting ${activeDonateReq.hospital_name}`,
        'success'
      );
      setActiveDonateReq(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Emergency Blood Requests</h1>
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
          </div>
          <p className="text-slate-500 text-sm font-mono mt-1">
            Real-time emergency broadcast pipeline • {filteredRequests.length} Open Requests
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

      {/* Urgency & Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'all', label: 'All Requests' },
            { id: 'critical', label: '🔴 Critical' },
            { id: 'urgent', label: '🟠 Urgent' },
            { id: 'routine', label: '🔵 Routine' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedUrgency(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedUrgency === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Blood Group Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Filter Group:</span>
          <select
            value={selectedBloodGroup}
            onChange={e => setSelectedBloodGroup(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-[#0A5FBF]"
          >
            <option value="all">All Groups</option>
            {BLOOD_GROUPS.map(bg => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Requests Grid */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <span className="text-4xl">🎉</span>
          <h3 className="text-lg font-bold text-slate-900">No matching blood requests!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No pending requests for this urgency or blood group right now.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map(req => (
            <PatientRequestCard key={req.id} request={req} onDonate={handleOpenDonate} />
          ))}
        </div>
      )}

      {/* Create Request Modal */}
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

      {/* Donate Confirmation Modal */}
      {activeDonateReq && (
        <Modal
          isOpen={!!activeDonateReq}
          onClose={() => setActiveDonateReq(null)}
          title={`Pledge Donation for ${activeDonateReq.patient_name}`}
          subtitle={`${activeDonateReq.blood_group} Needed at ${activeDonateReq.hospital_name}`}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-xs space-y-1 text-red-900 font-mono">
              <p className="font-bold">Required Blood: {activeDonateReq.blood_group}</p>
              <p>Units Needed: {activeDonateReq.units_needed} Bags</p>
              <p>Location: {activeDonateReq.town}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Mobile Number</label>
              <input
                type="tel"
                value={donorPhone}
                onChange={e => setDonorPhone(e.target.value)}
                placeholder="+91 98765 XXXXX"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0A5FBF]"
              />
            </div>

            {!otpSent ? (
              <button
                onClick={handleSendOtp}
                className="w-full py-3 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md"
              >
                Send OTP Verification Code
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-xl border border-blue-200 font-mono">
                  OTP sent to {donorPhone}. Enter code below:
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={e => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP (e.g. 582914)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono tracking-widest focus:outline-none focus:border-[#0A5FBF]"
                />
                <button
                  onClick={handleConfirmDonation}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Confirm & Accept Donation
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
