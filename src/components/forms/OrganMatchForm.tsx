import React, { useState } from 'react';
import type { OrganType, BloodGroup, Hospital } from '../../types';
import { ORGAN_TYPES, BLOOD_GROUPS } from '../../config/constants';
import { dbService } from '../../services/databaseService';
import { useNotification } from '../../store/NotificationContext';
import { hashPatientID } from '../../utils/encryptionService';

interface OrganMatchFormProps {
  hospitals: Hospital[];
  onSuccess: () => void;
  onCancel: () => void;
}

export const OrganMatchForm: React.FC<OrganMatchFormProps> = ({ hospitals, onSuccess, onCancel }) => {
  const { showToast } = useNotification();
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState<number>(42);
  const [organType, setOrganType] = useState<OrganType>('kidney');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [hlaType, setHlaType] = useState('HLA-A*02, HLA-B*27, HLA-DRB1*04');
  const [urgencyScore, setUrgencyScore] = useState<number>(5);
  const [hospitalId, setHospitalId] = useState<string>(hospitals[0]?.id || 'hosp-1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName) {
      showToast('Error', 'Please provide patient name.', 'warning');
      return;
    }

    const patientCode = hashPatientID(patientName, age);
    const selectedHosp = hospitals.find(h => h.id === hospitalId);

    dbService.addOrganQueueCandidate({
      hospital_id: hospitalId,
      hospital_name: selectedHosp?.name || 'Apollo City Hospital',
      patient_id: `pt-${Date.now()}`,
      patient_code: patientCode,
      organ_type: organType,
      blood_group: bloodGroup,
      hla_tissue_type: hlaType,
      urgency_score: urgencyScore
    });

    showToast('Organ Queue Entry Added', `Patient registered under PII code ${patientCode}`, 'success');
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 text-xs text-purple-900 font-mono">
        🔒 HIPAA ENCRYPTED PROTOCOL: Patient names are automatically hashed into anonymous medical codes (e.g. PT-9421-X).
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Patient Full Name (Confidential)</label>
          <input
            type="text"
            required
            placeholder="Patient Name"
            value={patientName}
            onChange={e => setPatientName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Age</label>
          <input
            type="number"
            value={age}
            onChange={e => setAge(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0A5FBF]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Organ Required</label>
          <select
            value={organType}
            onChange={e => setOrganType(e.target.value as OrganType)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold uppercase focus:outline-none focus:border-[#0A5FBF]"
          >
            {ORGAN_TYPES.map(o => (
              <option key={o} value={o}>
                {o.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Blood Group</label>
          <select
            value={bloodGroup}
            onChange={e => setBloodGroup(e.target.value as BloodGroup)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold focus:outline-none focus:border-[#0A5FBF]"
          >
            {BLOOD_GROUPS.map(bg => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">HLA Tissue Typing Sequence</label>
        <input
          type="text"
          value={hlaType}
          onChange={e => setHlaType(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0A5FBF]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Score (1 to 5)</label>
        <input
          type="range"
          min="1"
          max="5"
          value={urgencyScore}
          onChange={e => setUrgencyScore(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
          <span>1 - Stable</span>
          <span className="font-bold text-purple-700">Level {urgencyScore} Priority</span>
          <span>5 - Critical Immediate</span>
        </div>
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
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md shadow-purple-600/20"
        >
          Add to Waiting Queue
        </button>
      </div>
    </form>
  );
};
