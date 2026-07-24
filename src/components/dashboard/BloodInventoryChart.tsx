import React from 'react';
import type { BloodInventoryItem, BloodGroup } from '../../types';

interface BloodInventoryChartProps {
  inventory: BloodInventoryItem[];
}

export const BloodInventoryChart: React.FC<BloodInventoryChartProps> = ({ inventory }) => {
  const allGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const getUnits = (bg: BloodGroup) => {
    const item = inventory.find(i => i.blood_group === bg);
    return item ? item.units_available : 0;
  };

  const maxUnits = Math.max(...allGroups.map(getUnits), 20);

  return (
    <div className="glass-card-white p-7 rounded-3xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Blood Bank Inventory Gauges</h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">Live stock reserves by blood group</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono font-bold">
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs"></span> &gt;5 Units
          </span>
          <span className="flex items-center gap-1.5 text-amber-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs"></span> 2-5 Units
          </span>
          <span className="flex items-center gap-1.5 text-rose-700">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-xs"></span> &lt;2 Units
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
        {allGroups.map(bg => {
          const units = getUnits(bg);
          const percent = Math.min(100, Math.round((units / maxUnits) * 100));

          let barColor = 'bg-gradient-to-r from-emerald-500 to-teal-500';
          let textColor = 'text-emerald-700';
          let bgBadge = 'bg-emerald-50/60 border-emerald-200';

          if (units <= 2) {
            barColor = 'bg-gradient-to-r from-rose-600 to-red-500';
            textColor = 'text-rose-700';
            bgBadge = 'bg-rose-50/80 border-rose-200 pulse-urgent-badge';
          } else if (units <= 5) {
            barColor = 'bg-gradient-to-r from-amber-500 to-orange-500';
            textColor = 'text-amber-700';
            bgBadge = 'bg-amber-50/60 border-amber-200';
          }

          return (
            <div key={bg} className={`p-4 rounded-2xl border ${bgBadge} space-y-2.5 transition-all hover:scale-[1.02] shadow-xs`}>
              <div className="flex items-center justify-between">
                <span className="font-black text-xl text-slate-900 font-mono">{bg}</span>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 font-mono ${textColor}`}>
                  {units} Units
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 bg-slate-200/80 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full ${barColor} transition-all duration-500 rounded-full`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <span className="text-[10px] text-slate-500 block font-mono">
                {units <= 2 ? '⚠️ Urgent Replenishment' : 'Stock Operational'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
