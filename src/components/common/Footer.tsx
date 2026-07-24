import React from 'react';
import { BloodDropIcon, ShieldIcon, HospitalIcon } from './Icons';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200/90 text-sm shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Col 1 */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0A5FBF] to-blue-500 flex items-center justify-center text-white shadow-md shadow-blue-600/20">
                <BloodDropIcon size={20} className="fill-white/30" />
              </div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                AURA<span className="text-[#0A5FBF]">HEALTH</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              Ultra-luxury healthcare infrastructure connecting blood donors, seekers, and hospital organ centers across regional towns.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200 w-fit shadow-xs font-bold">
              <ShieldIcon size={14} />
              <span>HIPAA Encrypted Security</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-widest mb-4 font-mono">
              Public Portal
            </h4>
            <ul className="space-y-3 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('/')} className="hover:text-[#0A5FBF] transition-colors">
                  Home Landing Page
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/hospitals')} className="hover:text-[#0A5FBF] transition-colors">
                  Hospital Directory & Stock Map
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/blood-requests')} className="hover:text-[#0A5FBF] transition-colors">
                  Emergency Blood Listings
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/become-donor')} className="hover:text-[#0A5FBF] transition-colors">
                  Become a Donor Wizard
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-widest mb-4 font-mono">
              Role Portals
            </h4>
            <ul className="space-y-3 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('/dashboard/donor')} className="hover:text-[#0A5FBF] transition-colors">
                  Blood Donor Portal
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/dashboard/seeker')} className="hover:text-[#0A5FBF] transition-colors">
                  Blood Seeker Tracker
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/dashboard/hospital')} className="hover:text-[#0A5FBF] transition-colors">
                  Hospital Inventory Admin
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/dashboard/organ-coordinator')} className="hover:text-[#0A5FBF] transition-colors">
                  Cross-Hospital Matching Console
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-widest font-mono text-rose-600">
              Emergency Network
            </h4>
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl shadow-xs">
              <span className="text-[11px] font-black text-rose-700 block uppercase tracking-wider font-mono">
                24/7 Dispatch Hotline
              </span>
              <span className="text-lg font-black text-slate-900 font-mono block mt-1">
                +91 1800-287-AURA
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block font-mono">
                Cross-town cold-chain transport team on standby.
              </span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 AURA Health Infrastructure. All rights reserved.</p>
          <div className="flex gap-6 font-mono text-[11px]">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Hospital Node API</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
