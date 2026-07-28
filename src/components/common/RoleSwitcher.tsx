import React from 'react';
import { useAuth } from '../../store/AuthContext';
import type { UserRole } from '../../types';

interface RoleSwitcherProps {
  onNavigate?: (path: string) => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ onNavigate }) => {
  const { role, user, logout } = useAuth();

  const roleMeta: Record<UserRole, { label: string; icon: string; dashboard: string }> = {
    public: { label: 'Public Visitor', icon: '🌐', dashboard: '/' },
    donor: { label: 'Blood Donor', icon: '🩸', dashboard: '/dashboard/donor' },
    seeker: { label: 'Blood Seeker', icon: '🆘', dashboard: '/dashboard/seeker' },
    hospital_admin: { label: 'Hospital Admin', icon: '🏥', dashboard: '/dashboard/hospital' },
    organ_coordinator: { label: 'Organ Console', icon: '🧬', dashboard: '/dashboard/organ-coordinator' },
    super_admin: { label: 'Super Admin', icon: '👑', dashboard: '/dashboard/admin' }
  };

  const handleSelectPortal = (targetRole: string) => {
    if (targetRole === 'public') {
      logout();
      if (onNavigate) onNavigate('/');
      else window.location.hash = '/';
      return;
    }

    if (onNavigate) onNavigate('/login');
    else window.location.hash = '/login';
  };

  if (user && role !== 'public') {
    const currentInfo = roleMeta[role] || roleMeta.donor;
    return (
      <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
        <span className="text-emerald-400 font-mono text-[11px] font-bold flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          ACTIVE SESSION:
        </span>
        <span className="font-bold text-white flex items-center gap-1">
          <span>{currentInfo.icon}</span>
          <span className="hidden sm:inline">{user.full_name || user.email}</span>
          <span className="bg-slate-700 text-slate-300 text-[10px] px-1.5 py-0.5 rounded-md font-mono">{currentInfo.label}</span>
        </span>
        <button
          onClick={() => {
            logout();
            if (onNavigate) onNavigate('/login');
          }}
          className="ml-1 text-[11px] bg-red-950/60 hover:bg-red-900 text-rose-300 hover:text-white px-2 py-0.5 rounded-lg border border-red-800/50 transition-all font-semibold"
        >
          Sign Out 🚪
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
      <span className="text-sky-400 font-mono text-[11px] font-bold">PORTAL LOGIN:</span>
      <select
        onChange={e => handleSelectPortal(e.target.value)}
        defaultValue=""
        className="bg-slate-900 text-white font-bold text-xs py-1 px-2.5 rounded-lg border border-slate-700 focus:outline-none cursor-pointer"
      >
        <option value="" disabled>Select Portal...</option>
        <option value="donor">🩸 Blood Donor Portal</option>
        <option value="seeker">🆘 Blood Seeker Portal</option>
        <option value="hospital_admin">🏥 Hospital Administration</option>
        <option value="organ_coordinator">🧬 Organ Transplant Console</option>
      </select>
    </div>
  );
};
