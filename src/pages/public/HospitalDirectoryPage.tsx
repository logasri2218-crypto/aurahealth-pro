import React, { useState, useEffect } from 'react';
import type { Hospital, BloodInventoryItem } from '../../types';
import { dbService } from '../../services/databaseService';
import { TOWNS } from '../../config/constants';
import { HospitalCard } from '../../components/cards/HospitalCard';
import { HospitalMap } from '../../components/maps/HospitalMap';
import { Modal } from '../../components/common/Modal';
import { SearchIcon, HospitalIcon, BloodDropIcon, HeartOrganIcon, VerifiedIcon, PhoneIcon } from '../../components/common/Icons';
import { useAuth } from '../../store/AuthContext';

interface HospitalDirectoryPageProps {
  onNavigate: (path: string) => void;
}

export const HospitalDirectoryPage: React.FC<HospitalDirectoryPageProps> = ({ onNavigate }) => {
  const { user, role } = useAuth();
  const [hospitals, setHospitals] = useState<Hospital[]>(() => dbService.getHospitals());
  const [selectedTown, setSelectedTown] = useState<string>('All Districts (Tamil Nadu)');
  const [loading, setLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterBloodBank, setFilterBloodBank] = useState<boolean>(false);
  const [filterOrganCenter, setFilterOrganCenter] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Modal detail state
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [selectedStock, setSelectedStock] = useState<BloodInventoryItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    
    // Background async fetch without full screen blocking
    dbService.getHospitalsAsync(selectedTown).then(res => {
      if (isMounted) {
        setHospitals(res.hospitals);
        setApiError(res.apiError);
        setLoading(false);
      }
    });

    const unsubscribe = dbService.subscribe(() => {
      if (isMounted) {
        setHospitals(dbService.getHospitals());
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [selectedTown]);

  const handleOpenDetail = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setSelectedStock(dbService.getBloodInventory(hospital.id));
  };

  const filteredHospitals = hospitals.filter(h => {
    if (selectedTown !== 'All Districts (Tamil Nadu)') {
      const townQuery = selectedTown.split(' ')[0].split('/')[0].replace(/[^a-zA-Z]/g, '').toLowerCase();
      const hospitalTown = (h.town || '').toLowerCase();
      const hospitalAddr = (h.address || '').toLowerCase();
      const hospitalName = (h.name || '').toLowerCase();

      const match = hospitalTown.includes(townQuery) ||
                    townQuery.includes(hospitalTown) ||
                    hospitalAddr.includes(townQuery) ||
                    hospitalName.includes(townQuery);
      if (!match) return false;
    }

    if (filterBloodBank && !h.blood_bank_available) return false;
    if (filterOrganCenter && !h.organ_center_available) return false;
    if (
      searchQuery &&
      !h.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !h.address.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  if (!user || role === 'public') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mx-auto shadow-md border border-amber-200">
          🔒
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Sign In Required to Access Data
        </h2>
        <p className="text-slate-600 max-w-lg mx-auto text-sm leading-relaxed">
          Hospital stock levels, emergency contact lines, and organ transplant details are restricted to authenticated users. Please sign in with your email & password to access verified district healthcare data.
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
          Your account registration for <strong className="text-slate-900">{user.email}</strong> is under review by the Super Admin. Full hospital directory details and emergency contact lines will be accessible once approved by Super Admin.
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verified Hospital Directory</h1>
          <p className="text-slate-500 text-sm font-mono mt-1">
            {filteredHospitals.length} Healthcare Centers mapped across Tamil Nadu districts
          </p>
        </div>

        {/* Map / List view switcher */}
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl w-fit">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📋 List View
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'map' ? 'bg-white text-[#0A5FBF] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🗺️ Map View
          </button>
        </div>
      </div>

      {/* User Error Banner */}
      {apiError && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
          <span>{apiError}</span>
          <button
            onClick={() => {
              setSelectedTown('Chennai');
              setApiError(null);
            }}
            className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold rounded-lg text-[11px]"
          >
            Switch to Chennai
          </button>
        </div>
      )}

      {/* Sticky Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Search Bar */}
          <div className="relative">
            <SearchIcon size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search hospital name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0A5FBF]"
            />
          </div>

          {/* District Selector */}
          <div>
            <select
              value={selectedTown}
              onChange={e => setSelectedTown(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0A5FBF]"
            >
              {TOWNS.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterBloodBank(!filterBloodBank)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                filterBloodBank
                  ? 'bg-red-50 text-red-700 border-red-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              <BloodDropIcon size={14} />
              <span>Blood Bank</span>
            </button>

            <button
              onClick={() => setFilterOrganCenter(!filterOrganCenter)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                filterOrganCenter
                  ? 'bg-purple-50 text-purple-700 border-purple-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              <HeartOrganIcon size={14} />
              <span>Organ Center</span>
            </button>
          </div>

          {/* Reset Filters */}
          <button
            onClick={() => {
              setSelectedTown('All Districts (Tamil Nadu)');
              setSearchQuery('');
              setFilterBloodBank(false);
              setFilterOrganCenter(false);
            }}
            className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-xl transition-all"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Main Content (Loading, Grid or Map) */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <div className="w-10 h-10 border-4 border-[#0A5FBF] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 font-mono">Fetching OpenStreetMap verified hospitals for {selectedTown}...</p>
        </div>
      ) : viewMode === 'map' ? (
        <HospitalMap
          hospitals={filteredHospitals}
          selectedHospitalId={selectedHospital?.id}
          onSelectHospital={handleOpenDetail}
        />
      ) : filteredHospitals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <HospitalIcon size={40} className="text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Hospitals Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No healthcare centers currently match your search for "{searchQuery || selectedTown}". Try clearing search keywords or selecting a major district like Chennai or Coimbatore.
          </p>
          <button
            onClick={() => {
              setSelectedTown('All Districts (Tamil Nadu)');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-[#0A5FBF] text-white font-bold text-xs rounded-xl shadow-md"
          >
            Show All Tamil Nadu Hospitals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHospitals.map(hospital => (
            <HospitalCard
              key={hospital.id}
              hospital={hospital}
              onSelect={handleOpenDetail}
              onCall={phone => (window.location.href = `tel:${phone}`)}
            />
          ))}
        </div>
      )}

      {/* Hospital Detail Modal */}
      {selectedHospital && (
        <Modal
          isOpen={!!selectedHospital}
          onClose={() => setSelectedHospital(null)}
          title={selectedHospital.name}
          subtitle={`${selectedHospital.address} • ${selectedHospital.town}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            {/* Badges Bar */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                <VerifiedIcon size={14} /> Verified Hospital Node
              </span>
              <span className="bg-blue-50 text-blue-700 font-mono px-2.5 py-1 rounded-lg">
                Rating: ⭐ {selectedHospital.rating} / 5
              </span>
              <span className="bg-amber-50 text-amber-700 font-mono px-2.5 py-1 rounded-lg">
                ICU Beds Available: {selectedHospital.icu_beds_available}
              </span>
            </div>

            {/* Blood Bank Live Stock */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <BloodDropIcon size={16} className="text-red-600" />
                Live Blood Bank Stock Inventory
              </h4>

              {selectedStock.length === 0 ? (
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl font-mono">
                  No stock reported for this location currently.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {selectedStock.map(inv => (
                    <div
                      key={inv.id}
                      className={`p-3 rounded-xl border font-mono ${
                        inv.units_available <= 2
                          ? 'bg-red-50 border-red-200 text-red-800'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-base">{inv.blood_group}</span>
                        <span className="font-bold text-xs">{inv.units_available} Units</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-1">Exp: {inv.expiry_date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Organ Center Specs */}
            {selectedHospital.organ_center_available && (
              <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-2">
                <h4 className="font-bold text-purple-900 text-sm flex items-center gap-2">
                  <HeartOrganIcon size={16} className="text-purple-600" />
                  Regional Transplant & Organ Registry Node
                </h4>
                <p className="text-xs text-purple-800 leading-relaxed">
                  Equipped for Kidney, Liver, and Heart organ transplantation protocols with HLA tissue matching algorithms.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <a
                href={`tel:${selectedHospital.emergency_phone}`}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl text-center shadow-md flex items-center justify-center gap-1.5"
              >
                <PhoneIcon size={14} />
                <span>Call Emergency ({selectedHospital.emergency_phone})</span>
              </a>

              <button
                onClick={() => {
                  setSelectedHospital(null);
                  onNavigate('/blood-requests');
                }}
                className="flex-1 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl text-center"
              >
                Post Blood Request
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
