import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badgeText?: string;
  badgeType?: 'success' | 'warning' | 'urgent' | 'info';
  icon: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  badgeText,
  badgeType = 'info',
  icon
}) => {
  let badgeColor = 'bg-blue-50 text-[#0A5FBF] border-blue-200';
  if (badgeType === 'success') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (badgeType === 'warning') badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
  if (badgeType === 'urgent') badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="glass-card-white p-6 rounded-3xl space-y-3.5 group">
      <div className="flex items-center justify-between">
        <span className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">
          {title}
        </span>
        <div className="p-2.5 rounded-2xl bg-slate-100 text-[#0A5FBF] border border-slate-200 group-hover:scale-105 transition-transform">
          {icon}
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-3xl font-black text-slate-900 font-mono tracking-tight group-hover:text-[#0A5FBF] transition-colors">
          {value}
        </h3>
        {badgeText && (
          <span className={`text-[11px] font-extrabold font-mono px-2.5 py-0.5 rounded-lg border shadow-xs ${badgeColor}`}>
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && <p className="text-xs text-slate-500 font-sans">{subtitle}</p>}
    </div>
  );
};
