import React from 'react';
import type { Hospital } from '../../types';
import { HospitalIcon, VerifiedIcon, PhoneIcon, MapPinIcon, StarIcon, BloodDropIcon, HeartOrganIcon } from '../common/Icons';

interface HospitalCardProps {
  hospital: Hospital;
  onSelect: (hospital: Hospital) => void;
  onCall: (phone: string) => void;
  onRequestBlood?: (hospital: Hospital) => void;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({
  hospital,
  onSelect,
  onCall
}) => {
  return (
    <div className="glass-card-white rounded-3xl p-6 flex flex-col justify-between group">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#0A5FBF] flex items-center justify-center flex-shrink-0 group-hover:bg-[#0A5FBF] group-hover:text-white transition-all shadow-xs">
              <HospitalIcon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 leading-snug group-hover:text-[#0A5FBF] transition-colors">
                  {hospital.name}
                </h3>
                {hospital.is_verified && (
                  <span title="Verified Healthcare Institution">
                    <VerifiedIcon size={18} className="text-sky-500" />
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1 font-mono">
                <MapPinIcon size={13} className="text-slate-400" />
                {hospital.address}
              </p>
            </div>
          </div>
        </div>

        {/* Badges & Key Features */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 font-bold border border-amber-200 font-mono">
            <StarIcon size={13} className="text-amber-500" />
            {hospital.rating} ({hospital.reviews_count})
          </span>

          <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 font-mono font-medium">
            📍 {hospital.town.split(' ')[0]}
          </span>

          {hospital.blood_bank_available && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 font-bold border border-rose-200 font-mono">
              <BloodDropIcon size={13} className="text-rose-500" />
              Blood Bank
            </span>
          )}

          {hospital.organ_center_available && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-50 text-purple-700 font-bold border border-purple-200 font-mono">
              <HeartOrganIcon size={13} className="text-purple-500" />
              Organ Center
            </span>
          )}
        </div>

        {/* Live ICU & Stock status */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs font-mono">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">ICU BEDS FREE</span>
            <span className="font-extrabold text-emerald-600 text-sm">{hospital.icu_beds_available} Beds</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">EMERGENCY LINE</span>
            <span className="font-bold text-rose-600 text-xs">{hospital.emergency_phone}</span>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="pt-5 mt-4 border-t border-slate-100 flex items-center gap-2.5">
        <button
          onClick={() => onSelect(hospital)}
          className="flex-1 bg-[#0A5FBF] hover:bg-blue-700 text-white font-extrabold text-xs py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 transition-all text-center"
        >
          View Stock & Details
        </button>

        <button
          onClick={() => onCall(hospital.emergency_phone)}
          className="px-3.5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl border border-rose-200 font-extrabold text-xs transition-all flex items-center gap-1.5 shadow-xs"
          title="Emergency Direct Line"
        >
          <PhoneIcon size={14} />
          <span>Call</span>
        </button>
      </div>
    </div>
  );
};
