import React from 'react';

export const DonationTrendChart: React.FC = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const values = [120, 185, 240, 310, 290, 420, 530];
  const max = 600;

  return (
    <div className="glass-card-white p-7 rounded-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Monthly Donation Volume Trend</h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">+28% growth across Town A & Town B</p>
        </div>
        <span className="text-xs font-black font-mono text-[#0A5FBF] bg-blue-50 px-3 py-1 rounded-xl border border-blue-200 shadow-xs">
          2026 YTD Growth
        </span>
      </div>

      <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2">
        {months.map((m, idx) => {
          const val = values[idx];
          const heightPct = Math.round((val / max) * 100);
          return (
            <div key={m} className="flex-1 flex flex-col items-center gap-2 group">
              <div className="text-[11px] font-bold text-[#0A5FBF] opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                {val}
              </div>
              <div className="w-full bg-slate-100 rounded-t-2xl h-36 flex items-end overflow-hidden p-1 border border-slate-200">
                <div
                  className="w-full bg-gradient-to-t from-[#0A5FBF] to-blue-400 group-hover:from-blue-600 group-hover:to-blue-500 transition-all duration-300 rounded-t-xl shadow-md shadow-blue-600/20"
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-xs font-bold text-slate-500 font-mono group-hover:text-slate-900 transition-colors">
                {m}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
