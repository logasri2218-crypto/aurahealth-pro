import React, { useState } from 'react';
import { useAuth } from '../../store/AuthContext';
import type { UserRole } from '../../types';
import { BloodDropIcon, ShieldIcon, CheckIcon } from '../../components/common/Icons';

interface LoginPageProps {
  onNavigate: (path: string) => void;
  redirectPath?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, redirectPath }) => {
  const { login, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('donor');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const roleDetails: Record<UserRole, { email: string; label: string; icon: string; bg: string }> = {
    public: { email: 'public@auradonation.org', label: 'Public Portal', icon: '🌐', bg: 'bg-slate-900' },
    donor: { email: 'donor@auradonation.org', label: 'Blood Donor Portal', icon: '🩸', bg: 'bg-rose-600' },
    seeker: { email: 'seeker@auradonation.org', label: 'Blood Seeker Portal', icon: '🆘', bg: 'bg-amber-600' },
    hospital_admin: { email: 'hospital@auradonation.org', label: 'Hospital Administration', icon: '🏥', bg: 'bg-[#0A5FBF]' },
    organ_coordinator: { email: 'organ@auradonation.org', label: 'Organ Transplant Console', icon: '🧬', bg: 'bg-purple-600' },
    super_admin: { email: 'admin@auradonation.org', label: 'Super Admin Portal', icon: '👑', bg: 'bg-emerald-700' }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const inputEmail = email.trim();
    // Auto-detect Super Admin credentials if email is admin@auradonation.org
    let effectiveRole: UserRole = selectedRole;
    if (inputEmail.toLowerCase() === 'admin@auradonation.org' || inputEmail.toLowerCase().includes('admin@')) {
      effectiveRole = 'super_admin';
    }

    const targetEmail = inputEmail || roleDetails[effectiveRole].email;
    const targetPassword = password || 'password123';

    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMessage('⚠️ Please enter a valid email address.');
      return;
    }

    if (!targetPassword || targetPassword.length < 6) {
      setErrorMessage('⚠️ Password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      if (isSignUp) {
        await signUp(targetEmail, targetPassword, effectiveRole, fullName || targetEmail.split('@')[0]);
        setSuccessMessage(`🎉 Account created and authenticated for ${roleDetails[effectiveRole].label}!`);
      } else {
        await login(targetEmail, effectiveRole, targetPassword);
      }

      setTimeout(() => {
        if (redirectPath && redirectPath !== '/login') {
          onNavigate(redirectPath);
        } else if (effectiveRole === 'donor') onNavigate('/dashboard/donor');
        else if (effectiveRole === 'seeker') onNavigate('/dashboard/seeker');
        else if (effectiveRole === 'hospital_admin') onNavigate('/dashboard/hospital');
        else if (effectiveRole === 'organ_coordinator') onNavigate('/dashboard/organ-coordinator');
        else if (effectiveRole === 'super_admin') onNavigate('/dashboard/admin');
        else onNavigate('/');
      }, 500);
    } catch (err: any) {
      setErrorMessage(err.message || '⚠️ Authentication failed. Please check your credentials or connection.');
    } finally {
      setLoading(false);
    }
  };

  const activeInfo = roleDetails[selectedRole];

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className={`w-12 h-12 rounded-2xl ${activeInfo.bg} flex items-center justify-center text-white text-xl mx-auto shadow-md transition-all`}>
            {activeInfo.icon}
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {activeInfo.label}
          </h2>
          <p className="text-xs text-slate-500">
            {isSignUp
              ? 'Register your credentials securely with Supabase authentication.'
              : 'Enter your email & password to sign in.'}
          </p>
          {redirectPath && redirectPath !== '/login' && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-xl text-center">
              🔒 Authentication required to access protected route <span className="font-mono">{redirectPath}</span>
            </div>
          )}
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setIsSignUp(false); setErrorMessage(null); }}
            className={`flex-1 py-2 rounded-xl transition-all ${
              !isSignUp ? 'bg-white text-[#0A5FBF] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Email Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsSignUp(true); setErrorMessage(null); }}
            className={`flex-1 py-2 rounded-xl transition-all ${
              isSignUp ? 'bg-white text-[#0A5FBF] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            New Sign Up
          </button>
        </div>

        {/* Messages */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckIcon size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Public Target Portal Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Target Portal / Role</label>
          <select
            value={selectedRole}
            onChange={e => {
              setSelectedRole(e.target.value as UserRole);
              setErrorMessage(null);
            }}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0A5FBF]"
          >
            <option value="donor">🩸 Blood Donor Portal</option>
            <option value="seeker">🆘 Blood Seeker Portal</option>
            <option value="hospital_admin">🏥 Hospital Administration</option>
            <option value="organ_coordinator">🧬 Organ Transplant Console</option>
          </select>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Sarah Connor"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={roleDetails[selectedRole]?.email || 'e.g. user@auradonation.org'}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 ${activeInfo.bg} text-white font-bold text-xs rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2`}
          >
            <ShieldIcon size={16} />
            <span>{loading ? 'Authenticating with Supabase...' : isSignUp ? `Register Account` : `Sign In`}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
          {isSignUp ? 'Already registered? ' : 'Need an account? '}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#0A5FBF] font-bold hover:underline"
          >
            {isSignUp ? 'Sign In Here' : 'Create New Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
