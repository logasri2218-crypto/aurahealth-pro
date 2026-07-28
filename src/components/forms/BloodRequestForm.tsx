import React, { useState } from 'react';
import type { BloodGroup, UrgencyLevel, Hospital } from '../../types';
import { BLOOD_GROUPS, TOWNS } from '../../config/constants';
import { dbService } from '../../services/databaseService';
import { useNotification } from '../../store/NotificationContext';

interface BloodRequestFormProps {
  hospitals: Hospital[];
  onSuccess: () => void;
  onCancel: () => void;
}

export const BloodRequestForm: React.FC<BloodRequestFormProps> = ({ hospitals, onSuccess, onCancel }) => {
  const { showToast } = useNotification();
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [unitsNeeded, setUnitsNeeded] = useState<number>(2);
  const [hospitalId, setHospitalId] = useState<string>(hospitals[0]?.id || 'hosp-1');
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('urgent');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !contactPhone) {
      showToast('Validation Error', 'Please provide patient name and contact number.', 'warning');
      return;
    }

    const selectedHosp = hospitals.find(h => h.id === hospitalId);

    dbService.createBloodRequest({
      patient_name: patientName,
      blood_group: bloodGroup,
      units_needed: Number(unitsNeeded),
      hospital_id: hospitalId,
      hospital_name: selectedHosp?.name || 'Selected Hospital',
      urgency_level: urgencyLevel,
      contact_phone: contactPhone,
      notes,
      town: selectedHosp?.town || TOWNS[1]
    }, false);

    showToast('Blood Request Submitted', 'Request submitted for Super Admin verification before donor broadcast.', 'info');
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-red-50/70 p-3.5 rounded-xl border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
        <span className="text-base">🚨</span>
        <div>
          <span className="font-bold block">EMERGENCY BROADCAST SYSTEM</span>
          <span>Emergency requests are instantly pushed to all active donors in your selected town.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Patient Full Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Elena Rostova"
            value={patientName}
            onChange={e => setPatientName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF] focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone Number</label>
          <input
            type="tel"
            required
            placeholder="+91 98765 XXXXX"
            value={contactPhone}
            onChange={e => setContactPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF] focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Required Blood Group</label>
          <select
            value={bloodGroup}
            onChange={e => setBloodGroup(e.target.value as BloodGroup)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold focus:outline-none focus:border-[#0A5FBF]"
          >
            {BLOOD_GROUPS.map(bg => (
              <option key={bg} value={bg}>
                {bg} {bg === 'O-' ? '(Universal Donor)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Units Needed (Bags)</label>
          <input
            type="number"
            min="1"
            max="10"
            value={unitsNeeded}
            onChange={e => setUnitsNeeded(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold focus:outline-none focus:border-[#0A5FBF]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Destination Hospital</label>
        <select
          value={hospitalId}
          onChange={e => setHospitalId(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
        >
          {hospitals.map(h => (
            <option key={h.id} value={h.id}>
              {h.name} — {h.town}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Level</label>
        <div className="grid grid-cols-3 gap-2">
          {(['routine', 'urgent', 'critical'] as UrgencyLevel[]).map(u => (
            <button
              type="button"
              key={u}
              onClick={() => setUrgencyLevel(u)}
              className={`py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                urgencyLevel === u
                  ? u === 'critical'
                    ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-600/20'
                    : u === 'urgent'
                    ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20'
                    : 'bg-[#0A5FBF] text-white border-[#0A5FBF]'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Medical Reason / Special Notes</label>
        <textarea
          rows={2}
          placeholder="e.g. Emergency trauma care, scheduled surgery, ICU bed #4"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
        />
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/20"
        >
          Post Emergency Request
        </button>
      </div>
    </form>
  );
};
