import React from 'react';
import type { Donor } from '../../types';
import { VerifiedIcon, MapPinIcon } from '../common/Icons';

interface DonorCardProps {
  donor: Donor;
  onContact: (donor: Donor) => void;
}

export const DonorCard: React.FC<DonorCardProps> = ({ donor, onContact }) => {
  return (
    <div className="glass-card-white rounded-3xl p-6 flex flex-col justify-between group">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-base font-mono border border-rose-200 shadow-xs">
              {donor.blood_group}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-[#0A5FBF] transition-colors">{donor.full_name}</h4>
                {donor.is_verified && <VerifiedIcon size={16} className="text-sky-500" />}
              </div>
              <p className="text-xs text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                <MapPinIcon size={12} className="text-slate-400" /> {donor.town}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold font-mono border ${
              donor.is_available
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            {donor.is_available ? '🟢 Available' : '🔴 Standby'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center font-mono text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold">DONATIONS</span>
            <span className="font-black text-slate-900 text-sm">{donor.total_donations}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold">AGE</span>
            <span className="font-extrabold text-slate-700 text-xs">{donor.age} yrs</span>
          </div>
          <div>
            <span className="text-[10px] text-purple-600 block uppercase font-bold">BADGE</span>
            <span className="font-black text-purple-700 text-xs">{donor.badge}</span>
          </div>
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[11px] text-slate-400 font-mono">
          Last Donated: {donor.last_donation_date || 'New Hero'}
        </span>
        <button
          onClick={() => onContact(donor)}
          className="bg-blue-50 hover:bg-[#0A5FBF] text-[#0A5FBF] hover:text-white font-extrabold text-xs py-2 px-3.5 rounded-xl border border-blue-200 transition-all shadow-xs"
        >
          Contact Donor
        </button>
      </div>
    </div>
  );
};
