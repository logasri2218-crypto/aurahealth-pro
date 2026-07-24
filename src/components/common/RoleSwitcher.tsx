import React from 'react';
import { useAuth } from '../../store/AuthContext';
import type { UserRole } from '../../types';

export const RoleSwitcher: React.FC = () => {
  const { role, setRole } = useAuth();

  const rolesList: { id: UserRole; label: string; icon: string; activeClass: string }[] = [
    { id: 'public', label: 'Public Portal', icon: '🌐', activeClass: 'bg-slate-900 text-white shadow-md shadow-slate-900/10 border-slate-900' },
    { id: 'donor', label: 'Blood Donor', icon: '🩸', activeClass: 'bg-rose-600 text-white shadow-md shadow-rose-600/20 border-rose-600' },
    { id: 'seeker', label: 'Blood Seeker', icon: '🆘', activeClass: 'bg-amber-500 text-white shadow-md shadow-amber-500/20 border-amber-500' },
    { id: 'hospital_admin', label: 'Hospital Admin', icon: '🏥', activeClass: 'bg-[#0A5FBF] text-white shadow-md shadow-blue-600/20 border-[#0A5FBF]' },
    { id: 'organ_coordinator', label: 'Organ Console', icon: '🧬', activeClass: 'bg-purple-600 text-white shadow-md shadow-purple-600/20 border-purple-600' }
  ];

  return (
    <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200 backdrop-blur-md text-xs">
      <span className="text-slate-400 px-2 font-mono text-[10px] uppercase font-bold tracking-wider hidden xl:inline">
        DEMO ROLE:
      </span>
      {rolesList.map(r => {
        const isActive = role === r.id;
        return (
          <button
            key={r.id}
            onClick={() => setRole(r.id)}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 font-semibold text-xs border ${
              isActive
                ? `${r.activeClass} font-bold`
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
            title={`Switch role to ${r.label}`}
          >
            <span>{r.icon}</span>
            <span className="hidden md:inline">{r.label}</span>
          </button>
        );
      })}
    </div>
  );
};
