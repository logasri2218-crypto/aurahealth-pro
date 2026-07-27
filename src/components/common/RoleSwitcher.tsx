import React from 'react';
import { useAuth } from '../../store/AuthContext';
import type { UserRole } from '../../types';

export const RoleSwitcher: React.FC = () => {
  const { role, login, logout, user } = useAuth();

  const roleCredentials: Record<UserRole, { email: string; label: string; icon: string; activeClass: string }> = {
    public: { email: '', label: 'Public Portal', icon: '🌐', activeClass: 'bg-slate-900 text-white shadow-md shadow-slate-900/10 border-slate-900' },
    donor: { email: 'donor@auradonation.org', label: 'Blood Donor', icon: '🩸', activeClass: 'bg-rose-600 text-white shadow-md shadow-rose-600/20 border-rose-600' },
    seeker: { email: 'seeker@auradonation.org', label: 'Blood Seeker', icon: '🆘', activeClass: 'bg-amber-500 text-white shadow-md shadow-amber-500/20 border-amber-500' },
    hospital_admin: { email: 'hospital@auradonation.org', label: 'Hospital Admin', icon: '🏥', activeClass: 'bg-[#0A5FBF] text-white shadow-md shadow-blue-600/20 border-[#0A5FBF]' },
    organ_coordinator: { email: 'organ@auradonation.org', label: 'Organ Console', icon: '🧬', activeClass: 'bg-purple-600 text-white shadow-md shadow-purple-600/20 border-purple-600' },
    super_admin: { email: 'admin@auradonation.org', label: 'Super Admin', icon: '👑', activeClass: 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20 border-emerald-700' }
  };

  const handleSwitch = async (rId: UserRole) => {
    if (rId === 'public') {
      await logout();
      return;
    }
    const creds = roleCredentials[rId];
    await login(creds.email, rId, 'password123');
  };

  return (
    <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200 backdrop-blur-md text-xs">
      <span className="text-slate-400 px-2 font-mono text-[10px] uppercase font-bold tracking-wider hidden xl:inline">
        AUTH PERSONA:
      </span>
      {(Object.keys(roleCredentials) as UserRole[]).map(rId => {
        const item = roleCredentials[rId];
        const isActive = role === rId && (rId === 'public' ? user === null : user !== null);
        return (
          <button
            key={rId}
            onClick={() => handleSwitch(rId)}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 font-semibold text-xs border ${
              isActive
                ? `${item.activeClass} font-bold`
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
            title={`Authenticate as ${item.label}`}
          >
            <span>{item.icon}</span>
            <span className="hidden md:inline">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
