import React, { useState } from 'react';
import { useAuth } from '../../store/AuthContext';
import type { UserRole } from '../../types';
import { BloodDropIcon } from '../../components/common/Icons';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('sarah.c@auradonation.org');
  const [password, setPassword] = useState('password123');
  const [selectedRole, setSelectedRole] = useState<UserRole>('donor');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, selectedRole);

    if (selectedRole === 'donor') onNavigate('/dashboard/donor');
    else if (selectedRole === 'seeker') onNavigate('/dashboard/seeker');
    else if (selectedRole === 'hospital_admin') onNavigate('/dashboard/hospital');
    else if (selectedRole === 'organ_coordinator') onNavigate('/dashboard/organ-coordinator');
    else onNavigate('/');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#0A5FBF] to-blue-500 flex items-center justify-center text-white mx-auto shadow-md shadow-blue-500/20">
            <BloodDropIcon size={24} className="fill-white/30" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-500">Sign in to access your donation portal and health records.</p>
        </div>

        {/* Demo Persona Quick Select */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Select Login Role</label>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            {[
              { id: 'donor', label: '🩸 Blood Donor' },
              { id: 'seeker', label: '🆘 Blood Seeker' },
              { id: 'hospital_admin', label: '🏥 Hospital Admin' },
              { id: 'organ_coordinator', label: '🧬 Organ Coordinator' }
            ].map(r => (
              <button
                type="button"
                key={r.id}
                onClick={() => setSelectedRole(r.id as UserRole)}
                className={`py-2 px-3 rounded-xl border transition-all text-left ${
                  selectedRole === r.id
                    ? 'bg-[#0A5FBF] text-white border-[#0A5FBF] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all"
          >
            Sign In to Portal →
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
          New to AURA Health?{' '}
          <button onClick={() => onNavigate('/become-donor')} className="text-[#0A5FBF] font-bold hover:underline">
            Register as a Donor
          </button>
        </div>
      </div>
    </div>
  );
};
