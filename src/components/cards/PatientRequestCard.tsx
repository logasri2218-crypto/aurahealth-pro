import React from 'react';
import type { BloodRequest } from '../../types';
import { getUrgencyBadgeColor, formatRelativeTime, getStatusBadgeColor } from '../../utils/formatters';
import { BloodDropIcon, HospitalIcon, ClockIcon } from '../common/Icons';

interface PatientRequestCardProps {
  request: BloodRequest;
  onDonate: (request: BloodRequest) => void;
}

export const PatientRequestCard: React.FC<PatientRequestCardProps> = ({ request, onDonate }) => {
  const isCritical = request.urgency_level === 'critical';

  return (
    <div
      className={`glass-card-white rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between ${
        isCritical ? 'border-rose-300 shadow-rose-500/5 pulse-urgent-badge' : 'border-slate-200'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-xs ${getUrgencyBadgeColor(request.urgency_level)}`}>
          {isCritical && '🔴 '}
          {request.urgency_level} REQUEST
        </span>
        <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
          <ClockIcon size={13} />
          {formatRelativeTime(request.requested_date)}
        </span>
      </div>

      {/* Body */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-black text-2xl text-slate-900 font-mono flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center text-lg shadow-xs">
                <BloodDropIcon size={22} className="fill-rose-500/30" />
              </span>
              <span>{request.blood_group}</span>
              <span className="text-sm font-normal text-slate-500 font-sans">
                ({request.units_needed} {request.units_needed === 1 ? 'Unit' : 'Units'})
              </span>
            </h4>
            <p className="text-xs font-medium text-slate-600 mt-1.5">
              Patient: <span className="font-bold text-slate-900">{request.patient_name}</span>
            </p>
          </div>

          <div className="text-right">
            <span className={`px-3 py-1 rounded-xl text-xs font-black font-mono border shadow-xs ${getStatusBadgeColor(request.status)}`}>
              {request.status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Hospital detail */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs space-y-1">
          <p className="font-bold text-slate-800 flex items-center gap-2">
            <HospitalIcon size={15} className="text-[#0A5FBF]" />
            {request.hospital_name}
          </p>
          <p className="text-slate-500 font-mono pl-5">📍 {request.town}</p>
        </div>

        {request.notes && (
          <p className="text-xs text-slate-600 bg-amber-50/80 p-3 rounded-xl border border-amber-200/60 leading-relaxed italic font-sans">
            "{request.notes}"
          </p>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500 font-mono">
          <span>Fulfilled: {request.units_fulfilled}/{request.units_needed}</span>
        </div>

        {request.status === 'pending' ? (
          <button
            onClick={() => onDonate(request)}
            className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs py-3 px-5 rounded-xl shadow-md shadow-rose-600/20 transition-all flex items-center gap-2"
          >
            <BloodDropIcon size={16} />
            <span>I Want to Donate</span>
          </button>
        ) : (
          <span className="text-xs font-extrabold text-emerald-600 flex items-center gap-1.5 font-mono">
            ✓ Donor Matched ({request.donor_name || 'Verified'})
          </span>
        )}
      </div>
    </div>
  );
};
