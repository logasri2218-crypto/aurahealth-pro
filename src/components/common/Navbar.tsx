import React, { useState } from 'react';
import { BloodDropIcon, NotificationIcon, PhoneIcon } from './Icons';
import { useAuth } from '../../store/AuthContext';
import { useNotification } from '../../store/NotificationContext';
import { RoleSwitcher } from './RoleSwitcher';
import { formatRelativeTime } from '../../utils/formatters';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { role, user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotification();
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardPathForRole = () => {
    switch (role) {
      case 'donor':
        return '/dashboard/donor';
      case 'seeker':
        return '/dashboard/seeker';
      case 'hospital_admin':
        return '/dashboard/hospital';
      case 'organ_coordinator':
        return '/dashboard/organ-coordinator';
      case 'super_admin':
        return '/dashboard/admin';
      default:
        return '/dashboard/donor';
    }
  };

  const getNavLinksForRole = (): { label: string; path: string }[] => {
    switch (role) {
      case 'super_admin':
        return [
          { label: 'Home', path: '/' },
          { label: '👑 Master Admin Portal', path: '/dashboard/admin' },
          { label: '🏥 Find Hospitals', path: '/hospitals' },
          { label: '🚨 Blood Requests', path: '/blood-requests' },
          { label: '🧬 Organ Console', path: '/dashboard/organ-coordinator' }
        ];

      case 'hospital_admin':
        return [
          { label: 'Home', path: '/' },
          { label: '🏥 Hospital Console', path: '/dashboard/hospital' },
          { label: '🚨 Blood Requests', path: '/blood-requests' },
          { label: '🏥 Hospital Directory', path: '/hospitals' }
        ];

      case 'organ_coordinator':
        return [
          { label: 'Home', path: '/' },
          { label: '🧬 Organ Transplant Console', path: '/dashboard/organ-coordinator' },
          { label: '🚨 Blood Requests', path: '/blood-requests' },
          { label: '🏥 Hospital Directory', path: '/hospitals' }
        ];

      case 'donor':
        return [
          { label: 'Home', path: '/' },
          { label: '🩸 Donor Portal', path: '/dashboard/donor' },
          { label: '🚨 Blood Requests', path: '/blood-requests' },
          { label: '🏥 Find Hospitals', path: '/hospitals' }
        ];

      case 'seeker':
        return [
          { label: 'Home', path: '/' },
          { label: '🆘 Seeker Portal', path: '/dashboard/seeker' },
          { label: '🚨 Blood Requests', path: '/blood-requests' },
          { label: '🏥 Find Hospitals', path: '/hospitals' }
        ];

      default:
        return [
          { label: 'Home', path: '/' },
          { label: 'Find Hospitals', path: '/hospitals' },
          { label: 'Blood Requests', path: '/blood-requests' },
          { label: 'Become a Donor', path: '/become-donor' }
        ];
    }
  };

  const navLinks = getNavLinksForRole();


  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
      {/* Top Emergency & Role Bar */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2 font-mono text-[11px] text-sky-400">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-md shadow-emerald-500/50"></span>
          </span>
          <span className="font-semibold tracking-wide">
            CROSS-HOSPITAL NETWORK: 48 VERIFIED NODES ONLINE
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="tel:180028724325"
            className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-bold transition-colors text-[11px] font-mono bg-rose-950/40 px-3 py-1 rounded-full border border-rose-800/60 shadow-xs"
          >
            <PhoneIcon size={12} />
            <span>24/7 DISPATCH: 1800-287-AURA</span>
          </a>

          {/* Interactive Role Switcher */}
          <RoleSwitcher onNavigate={onNavigate} />
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3.5 cursor-pointer group"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0A5FBF] to-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-all duration-300 border border-blue-400/30">
            <BloodDropIcon size={24} className="text-white fill-white/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-2xl tracking-tight text-slate-900 font-sans">
                AURA<span className="text-[#0A5FBF]">HEALTH</span>
              </span>
              <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs tracking-widest uppercase border border-rose-200">
                PLATFORM
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono tracking-tight -mt-0.5">
              Blood & Organ Matching Infrastructure
            </p>
          </div>
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80">
          {navLinks.map(link => {
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => onNavigate(link.path)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-white text-[#0A5FBF] shadow-md shadow-slate-900/5 font-extrabold border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Action Controls & Notifications */}
        <div className="flex items-center gap-3">
          {/* Notification Flyout Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDrawer(!showNotifDrawer)}
              className="relative p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200/80 border border-slate-200 transition-all shadow-xs"
              title="Notifications"
            >
              <NotificationIcon size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-md shadow-rose-600/30 animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Drawer */}
            {showNotifDrawer && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-slate-200/90 py-3 z-50 overflow-hidden text-slate-900">
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#0A5FBF] animate-pulse"></span>
                    Live Notifications
                  </h4>
                  <span className="text-xs text-slate-500 font-mono">{notifications.length} Total</span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 text-center">No notifications yet.</p>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => markAsRead(n.id)}
                        className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer ${
                          !n.is_read ? 'bg-blue-50/50 border-l-2 border-[#0A5FBF]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="text-xs font-bold text-slate-900 leading-snug">{n.title}</h5>
                          <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                            {formatRelativeTime(n.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick CTA & Sign Out */}
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate(getDashboardPathForRole())}
                className="bg-[#0A5FBF] hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all border border-blue-400/20 hidden sm:inline-block"
              >
                {role === 'super_admin'
                  ? '👑 Master Portal'
                  : role === 'hospital_admin'
                  ? '🏥 Hospital Console'
                  : role === 'organ_coordinator'
                  ? '🧬 Organ Console'
                  : role === 'seeker'
                  ? '🆘 Seeker Portal'
                  : '🩸 Donor Portal'}
              </button>
              <button
                onClick={async () => {
                  await logout();
                  onNavigate('/login');
                }}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all"
                title="Sign Out of session"
              >
                Sign Out 🚪
              </button>
            </div>
          ) : (
            <button
              onClick={() => onNavigate('/login')}
              className="bg-[#0A5FBF] hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all"
            >
              Sign In 🔑
            </button>
          )}


          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navLinks.map(link => (
            <button
              key={link.path}
              onClick={() => {
                onNavigate(link.path);
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
