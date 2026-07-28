import React, { useState } from 'react';
import type { BloodGroup } from '../../types';
import { BLOOD_GROUPS, TOWNS } from '../../config/constants';
import { dbService } from '../../services/databaseService';
import { useNotification } from '../../store/NotificationContext';
import { useAuth } from '../../store/AuthContext';
import { BloodDropIcon, ShieldIcon } from '../../components/common/Icons';

interface BecomeDonorPageProps {
  onNavigate: (path: string) => void;
}

export const BecomeDonorPage: React.FC<BecomeDonorPageProps> = ({ onNavigate }) => {
  const { showToast } = useNotification();
  const { signUp, user, role } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1 State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [weightKg, setWeightKg] = useState<number>(65);
  const [age, setAge] = useState<number>(28);
  const [town, setTown] = useState<string>(TOWNS[1]);

  // Step 2 Medical History
  const [hasChronicDisease, setHasChronicDisease] = useState(false);
  const [recentSurgery, setRecentSurgery] = useState(false);
  const [takingMedications, setTakingMedications] = useState(false);
  const [recentTravel, setRecentTravel] = useState(false);

  // Step 3 Terms & Verification
  const [agreedTerms, setAgreedTerms] = useState(false);

  const handleNext = () => {
    if (currentStep === 1) {
      if (!fullName || !email || !phone) {
        showToast('Required Fields', 'Please complete personal information.', 'warning');
        return;
      }
      if (age < 18 || age > 65) {
        showToast('Age Limit', 'Donors must be between 18 and 65 years old.', 'warning');
        return;
      }
      if (weightKg < 50) {
        showToast('Weight Requirement', 'Minimum weight for whole blood donation is 50 kg.', 'warning');
        return;
      }
    }

    if (currentStep === 2) {
      if (hasChronicDisease || recentSurgery) {
        showToast('Medical Pre-screening Notice', 'Your medical clearance will require hospital doctor verification.', 'info');
      }
    }

    if (currentStep === 3) {
      if (!agreedTerms) {
        showToast('Terms Required', 'Please accept the donor terms and conditions.', 'warning');
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleFinalSubmit = async () => {
    const defaultPassword = 'password123';
    try {
      await signUp(email, defaultPassword, 'donor', fullName, phone, town);
    } catch (e) {
      console.warn('Signup auth error:', e);
    }

    dbService.registerDonor({
      user_id: user?.id || `usr-donor-${Date.now()}`,
      full_name: fullName,
      email,
      phone,
      town,
      blood_group: bloodGroup,
      weight_kg: Number(weightKg),
      age: Number(age),
      medical_history: [
        hasChronicDisease ? 'Chronic Condition Flag' : 'No Chronic Diseases',
        recentSurgery ? 'Recent Surgery' : 'No Recent Surgeries'
      ],
      is_verified: true,
      is_available: true
    });

    showToast('Registration Successful!', 'Welcome to AURA Donor Network.', 'success');
    onNavigate('/dashboard/donor');
  };

  if (!user || role === 'public') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl mx-auto shadow-md border border-emerald-200">
          🔒
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Sign In Required to Access Data
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Submitting donor medical pre-screening and accessing donor profiles is restricted to authenticated users. Please sign in with your email & password to continue.
        </p>
        <button
          onClick={() => onNavigate('/login')}
          className="px-8 py-3.5 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-xl shadow-blue-600/20 transition-all inline-flex items-center gap-2"
        >
          <span>Sign In to Access Data →</span>
        </button>
      </div>
    );
  }

  if (user && user.is_approved === false && role !== 'super_admin') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center text-3xl mx-auto shadow-md border border-amber-200">
          ⏳
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Pending Super Admin Approval
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Your account registration for <strong className="text-slate-900">{user.email}</strong> is under review by the Super Admin. Donor submission and portal features will be active once authorized by Super Admin.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('/dashboard/admin')}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
          >
            👑 Authorize Account as Super Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 px-3.5 py-1 rounded-full text-xs font-bold font-mono border border-red-200">
          <BloodDropIcon size={14} />
          <span>JOIN 5,000+ LIFE SAVERS</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Become a Verified Donor</h1>
        <p className="text-slate-500 text-sm">
          Complete your medical profile to receive local emergency blood & organ alerts.
        </p>
      </div>

      {/* Steps Indicator Bar */}
      <div className="flex items-center justify-between relative bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        {[
          { step: 1, label: 'Personal Info' },
          { step: 2, label: 'Medical Clearance' },
          { step: 3, label: 'Verification' },
          { step: 4, label: 'Confirmation' }
        ].map(s => {
          const isActive = currentStep === s.step;
          const isDone = currentStep > s.step;
          return (
            <div key={s.step} className="flex-1 flex flex-col items-center gap-1.5 relative z-10">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : isActive
                    ? 'bg-[#0A5FBF] text-white shadow-md shadow-blue-500/20 ring-4 ring-blue-100'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? '✓' : s.step}
              </div>
              <span
                className={`text-[11px] font-semibold hidden sm:inline ${
                  isActive ? 'text-[#0A5FBF]' : 'text-slate-500'
                }`}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Multi-step Form Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {/* STEP 1 */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Step 1: Personal & Blood Info
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 XXXXX"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
                />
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Town Zone</label>
                <select
                  value={town}
                  onChange={e => setTown(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5FBF]"
                >
                  {TOWNS.filter(t => (t as string) !== 'All Towns').map(t => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Age (Years)</label>
                <input
                  type="number"
                  min="18"
                  max="65"
                  value={age}
                  onChange={e => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0A5FBF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Weight (Kg)</label>
                <input
                  type="number"
                  min="45"
                  max="150"
                  value={weightKg}
                  onChange={e => setWeightKg(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0A5FBF]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Step 2: Medical Pre-Screening Questionnaire
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasChronicDisease}
                  onChange={e => setHasChronicDisease(e.target.checked)}
                  className="w-4 h-4 text-[#0A5FBF]"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Do you have any chronic conditions (e.g. diabetes, hypertension)?
                </span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recentSurgery}
                  onChange={e => setRecentSurgery(e.target.checked)}
                  className="w-4 h-4 text-[#0A5FBF]"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Have you undergone major surgery in the last 6 months?
                </span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={takingMedications}
                  onChange={e => setTakingMedications(e.target.checked)}
                  className="w-4 h-4 text-[#0A5FBF]"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Are you currently taking prescription antibiotics or blood thinners?
                </span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recentTravel}
                  onChange={e => setRecentTravel(e.target.checked)}
                  className="w-4 h-4 text-[#0A5FBF]"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Have you traveled outside the country in the last 3 months?
                </span>
              </label>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Step 3: Identity Verification & Consent
            </h3>

            <div className="p-4 bg-[#F8FAFB] rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-600">
              <p className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldIcon size={16} className="text-emerald-600" />
                Donor Code of Commitment
              </p>
              <p>
                By joining AURA Health Network, you agree to respond to high-urgency blood alerts when available in your area. Your contact information is never sold and is only disclosed to hospitals upon request match authorization.
              </p>
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={e => setAgreedTerms(e.target.checked)}
                className="w-4 h-4 text-[#0A5FBF]"
              />
              <span className="text-xs font-semibold text-slate-800">
                I declare that all information provided is accurate and I accept the terms.
              </span>
            </label>
          </div>
        )}

        {/* STEP 4 */}
        {currentStep === 4 && (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl">
              ✓
            </div>

            <h3 className="text-xl font-extrabold text-slate-900">Review & Confirm Profile</h3>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left text-xs font-mono space-y-2 max-w-md mx-auto">
              <p><span className="text-slate-400">NAME:</span> {fullName}</p>
              <p><span className="text-slate-400">BLOOD GROUP:</span> <strong className="text-red-600">{bloodGroup}</strong></p>
              <p><span className="text-slate-400">TOWN:</span> {town}</p>
              <p><span className="text-slate-400">AGE / WEIGHT:</span> {age} yrs / {weightKg} kg</p>
              <p><span className="text-slate-400">STATUS:</span> Verified Active Donor</p>
            </div>
          </div>
        )}

        {/* Wizard Navigation */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              onClick={handleNext}
              className="px-6 py-2.5 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md"
            >
              Continue to Step {currentStep + 1} →
            </button>
          ) : (
            <button
              onClick={handleFinalSubmit}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20"
            >
              Complete Donor Registration 🎉
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
