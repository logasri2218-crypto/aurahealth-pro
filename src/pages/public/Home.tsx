import React, { useState } from 'react';
import { BloodDropIcon, HeartOrganIcon, HospitalIcon, ShieldIcon, ActivityIcon, EmergencyIcon, StarIcon, CheckIcon } from '../../components/common/Icons';

interface HomeProps {
  onNavigate: (path: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const stats = [
    { label: 'VERIFIED DONORS', value: '5,234', icon: '🩸', change: '+12% this month', bg: 'bg-rose-50 border-rose-100 text-rose-700' },
    { label: 'UNITS DONATED', value: '1,842', icon: '💉', change: '350ml standard', bg: 'bg-blue-50 border-blue-100 text-blue-700' },
    { label: 'LIVES SAVED', value: '342', icon: '❤️', change: 'Cross-town impact', bg: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
    { label: 'PARTNER HOSPITALS', value: '48', icon: '🏥', change: 'Regional network', bg: 'bg-purple-50 border-purple-100 text-purple-700' }
  ];

  const features = [
    {
      title: 'Real-time Matching OS',
      desc: 'Precision ABO/Rh blood compatibility & HLA tissue typing algorithm for instant donor-patient pairing.',
      icon: <ActivityIcon className="text-[#0A5FBF]" size={26} />,
      accent: 'border-blue-200 hover:border-[#0A5FBF]'
    },
    {
      title: 'HIPAA Encrypted Vault',
      desc: 'Anonymous PII patient code hashing (PT-9421-X) & medical clearance registries.',
      icon: <ShieldIcon className="text-emerald-600" size={26} />,
      accent: 'border-emerald-200 hover:border-emerald-500'
    },
    {
      title: 'Cross-Hospital Dispatch',
      desc: 'Dual doctor sign-off protocols authorizing emergency cold-chain inter-town transport.',
      icon: <HospitalIcon className="text-purple-600" size={26} />,
      accent: 'border-purple-200 hover:border-purple-500'
    },
    {
      title: 'Rapid Alert Broadcast',
      desc: 'Automated push alerts dispatched to verified donors within a 15km radius in under 30 seconds.',
      icon: <EmergencyIcon className="text-rose-600" size={26} />,
      accent: 'border-rose-200 hover:border-rose-500'
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Arthur Pendelton',
      role: 'Chief Medical Officer, Apollo City Hospital',
      quote: 'AURA Health Network reduced our emergency O-Negative search time from hours to under 12 minutes during critical trauma surgeries.',
      avatar: '👨‍⚕️'
    },
    {
      name: 'Elena Rostova',
      role: 'Organ Recipient Patient',
      quote: 'The cross-hospital matching console located a compatible kidney donor in Town B in record time. I am forever grateful.',
      avatar: '👩'
    },
    {
      name: 'Sarah Connor',
      role: 'Platinum Blood Donor (8+ Donations)',
      quote: 'The donor dashboard makes tracking my next eligible donation date and local hospital emergency alerts so effortless.',
      avatar: '🩸'
    }
  ];

  const faqs = [
    {
      q: 'How does cross-hospital matching work?',
      a: 'When a critical blood or organ request is created, AURA Health queries the live stock of 48 partner hospitals in Town A, Town B, and surrounding districts. If local inventory is low, a cross-town dispatch protocol is initiated requiring dual doctor clearance.'
    },
    {
      q: 'Who can register as a blood donor?',
      a: 'Any individual aged 18 to 65 weighing at least 50 kg with no major chronic conditions or recent surgeries within the past 6 months can register.'
    },
    {
      q: 'Is patient data encrypted and protected?',
      a: 'Yes! Patient identities in organ waiting queues are automatically converted into anonymous medical codes (e.g. PT-9421-X) compliant with healthcare privacy standards.'
    },
    {
      q: 'How frequently can I donate blood?',
      a: 'Whole blood can be donated every 56 days (8 weeks). Our system automatically calculates your next eligible date and sends a notification.'
    }
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-6 p-8 sm:p-14 lg:p-20 bg-gradient-to-br from-slate-900 via-[#0A5FBF] to-blue-900 text-white shadow-2xl">
        {/* Background Light Effects */}
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-sky-400/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-rose-500/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-xs font-mono text-blue-100 shadow-md">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50"></span>
            <span className="font-semibold tracking-wide">NEXT-GEN DONATION INFRASTRUCTURE</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
            Save Lives With <br />
            <span className="bg-gradient-to-r from-white via-sky-100 to-rose-200 bg-clip-text text-transparent">
              Precision Matching
            </span>
          </h1>

          <p className="text-base sm:text-xl text-blue-100 max-w-2xl leading-relaxed font-normal">
            Real-time blood stock tracking, automated donor dispatch, and cross-hospital organ coordination. Connecting patients, donors, and trauma centers across regional towns.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('/blood-requests')}
              className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm px-8 py-4 rounded-2xl shadow-xl shadow-rose-600/30 transition-all transform hover:-translate-y-0.5 border border-rose-400/40 flex items-center gap-2.5"
            >
              <BloodDropIcon size={20} />
              <span>Find Emergency Requests</span>
            </button>

            <button
              onClick={() => onNavigate('/hospitals')}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-sm px-7 py-4 rounded-2xl backdrop-blur-md transition-all flex items-center gap-2.5 shadow-lg"
            >
              <HospitalIcon size={20} className="text-sky-300" />
              <span>Hospital Directory Map</span>
            </button>

            <button
              onClick={() => onNavigate('/become-donor')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm px-7 py-4 rounded-2xl shadow-xl shadow-emerald-600/20 transition-all border border-emerald-400/30"
            >
              Become a Donor
            </button>
          </div>

          {/* Badges Bar */}
          <div className="pt-8 border-t border-white/15 flex flex-wrap items-center gap-6 text-xs text-blue-100 font-mono">
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 backdrop-blur-md">
              <ShieldIcon size={16} className="text-emerald-400" />
              <span>HIPAA Compliant Security</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 backdrop-blur-md">
              <CheckIcon size={16} className="text-sky-300" />
              <span>48 Verified Trauma Nodes</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 backdrop-blur-md">
              <HeartOrganIcon size={16} className="text-purple-300" />
              <span>HLA Tissue Compatibility Engine</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Statistics Counter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {stats.map(s => (
            <div
              key={s.label}
              className="glass-card-white p-6 rounded-3xl border border-slate-200 flex items-center justify-between group"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">
                  {s.label}
                </span>
                <h3 className="text-3xl font-black text-slate-900 font-mono tracking-tight group-hover:text-[#0A5FBF] transition-colors">
                  {s.value}
                </h3>
                <span className="text-[11px] font-mono text-slate-500 block">
                  {s.change}
                </span>
              </div>
              <div className={`text-3xl p-3.5 rounded-2xl border ${s.bg}`}>
                {s.icon}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full text-xs font-mono text-[#0A5FBF] font-bold">
            <span>ENGINEERED FOR CLINICAL RELIABILITY</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Built for Medical Precision</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Enterprise health infrastructure designed to streamline donor availability, hospital stock visibility, and emergency transplant logistics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => (
            <div
              key={f.title}
              className={`glass-card-white p-7 rounded-3xl border ${f.accent} space-y-4 group`}
            >
              <div className="p-3.5 bg-slate-50 rounded-2xl w-fit border border-slate-100">{f.icon}</div>
              <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-[#0A5FBF] transition-colors">{f.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Action Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card-white p-8 rounded-3xl border border-rose-200 flex flex-col justify-between hover:border-rose-400">
            <div className="space-y-3">
              <span className="text-xs font-mono text-rose-600 uppercase font-black tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
                Emergency Broadcast
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Need Blood Urgently?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Submit a critical request broadcasted to all hospitals and active blood donors in your area.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/blood-requests')}
              className="w-full mt-6 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-lg shadow-rose-600/20 transition-all"
            >
              Request Blood Now →
            </button>
          </div>

          <div className="glass-card-white p-8 rounded-3xl border border-emerald-200 flex flex-col justify-between hover:border-emerald-400">
            <div className="space-y-3">
              <span className="text-xs font-mono text-emerald-600 uppercase font-black tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Donor Network
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Become a Life Saver</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register your blood group, set availability, and receive notifications when patients nearby need help.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/become-donor')}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
            >
              Register as Donor →
            </button>
          </div>

          <div className="glass-card-white p-8 rounded-3xl border border-blue-200 flex flex-col justify-between hover:border-blue-400">
            <div className="space-y-3">
              <span className="text-xs font-mono text-[#0A5FBF] uppercase font-black tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0A5FBF] animate-pulse"></span>
                Hospital Portal
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Hospital Administration</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage blood bank stock levels, view patient waiting queues, and participate in cross-town organ transport.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/dashboard/hospital')}
              className="w-full mt-6 bg-[#0A5FBF] hover:bg-blue-700 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all"
            >
              Admin Dashboard →
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Trusted by Medical Leaders</h2>
          <p className="text-slate-600 text-sm">Hear from trauma doctors, donors, and organ recipients.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-card-white p-7 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <StarIcon key={i} size={16} />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">"{t.quote}"</p>
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                <span className="text-2xl p-2.5 bg-slate-50 rounded-2xl border border-slate-200">{t.avatar}</span>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{t.name}</h4>
                  <p className="text-[11px] text-slate-500 font-mono">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-slate-600 text-sm">Everything you need to know about blood & organ donation process.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs transition-all"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left font-bold text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50"
                >
                  <span>{faq.q}</span>
                  <span className="text-slate-400 font-mono text-base">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
