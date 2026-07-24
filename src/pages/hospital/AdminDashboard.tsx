import React, { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { dbService } from '../../services/databaseService';
import type { BloodInventoryItem, BloodRequest, BloodGroup } from '../../types';
import { BloodInventoryChart } from '../../components/dashboard/BloodInventoryChart';
import { DonationTrendChart } from '../../components/dashboard/DonationTrendChart';
import { StatCard } from '../../components/cards/StatCard';
import { useNotification } from '../../store/NotificationContext';
import { HospitalIcon, BloodDropIcon, ShieldIcon, VerifiedIcon } from '../../components/common/Icons';

export const AdminDashboard: React.FC = () => {
  const { currentHospitalProfile } = useAuth();
  const { showToast } = useNotification();
  const [inventory, setInventory] = useState<BloodInventoryItem[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);

  useEffect(() => {
    if (currentHospitalProfile) {
      setInventory(dbService.getBloodInventory(currentHospitalProfile.id));
    }
    setRequests(dbService.getBloodRequests());

    return dbService.subscribe(() => {
      if (currentHospitalProfile) {
        setInventory(dbService.getBloodInventory(currentHospitalProfile.id));
      }
      setRequests(dbService.getBloodRequests());
    });
  }, [currentHospitalProfile]);

  const handleUpdateStock = (bloodGroup: BloodGroup, delta: number) => {
    if (currentHospitalProfile) {
      dbService.updateBloodStock(currentHospitalProfile.id, bloodGroup, delta);
      showToast(
        'Stock Level Updated',
        `${bloodGroup} units adjusted by ${delta > 0 ? '+' : ''}${delta}`,
        'info'
      );
    }
  };

  if (!currentHospitalProfile) {
    return <div className="p-8 text-center">Loading hospital admin profile...</div>;
  }

  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-[#0A5FBF] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {currentHospitalProfile.name}
            </h1>
            <VerifiedIcon size={22} className="text-[#0EA5E9]" />
          </div>
          <p className="text-xs text-blue-200 font-mono">
            {currentHospitalProfile.town} • Emergency: {currentHospitalProfile.emergency_phone} • License Verified
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-right">
          <span className="text-[10px] font-mono text-blue-200 block uppercase font-bold">
            Total Blood Bank Stock
          </span>
          <span className="text-2xl font-extrabold font-mono text-emerald-400">{totalUnits} Units</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Stock Available"
          value={`${totalUnits} Units`}
          subtitle="Across 8 blood groups"
          badgeText="Operational"
          badgeType="success"
          icon={<BloodDropIcon className="text-red-500" size={20} />}
        />

        <StatCard
          title="Open Requests"
          value={requests.filter(r => r.status === 'pending').length}
          subtitle="Hospital patient queue"
          badgeText="Active"
          badgeType="warning"
          icon="🚨"
        />

        <StatCard
          title="ICU Beds Free"
          value={currentHospitalProfile.icu_beds_available}
          subtitle="Trauma care readiness"
          badgeText="Available"
          badgeType="info"
          icon={<HospitalIcon className="text-blue-500" size={20} />}
        />

        <StatCard
          title="Organ Center Node"
          value={currentHospitalProfile.organ_center_available ? 'Active' : 'Standby'}
          subtitle="Regional transplant queue"
          badgeText="Verified"
          badgeType="success"
          icon="🧬"
        />
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BloodInventoryChart inventory={inventory} />
        <DonationTrendChart />
      </div>

      {/* Stock Management Inventory Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Blood Bank Inventory Controls</h3>
            <p className="text-xs text-slate-500 font-mono">Real-time stock adjustment console</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {(['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] as BloodGroup[]).map(bg => {
            const item = inventory.find(i => i.blood_group === bg);
            const units = item ? item.units_available : 0;
            return (
              <div
                key={bg}
                className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between font-mono"
              >
                <div>
                  <span className="font-extrabold text-slate-900 text-base block">{bg}</span>
                  <span className="text-xs text-slate-600 font-bold">{units} Units</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleUpdateStock(bg, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold flex items-center justify-center text-sm"
                  >
                    -
                  </button>
                  <button
                    onClick={() => handleUpdateStock(bg, 1)}
                    className="w-7 h-7 rounded-lg bg-[#0A5FBF] text-white hover:bg-blue-700 font-bold flex items-center justify-center text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
