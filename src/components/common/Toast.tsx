import React from 'react';
import { useNotification } from '../../store/NotificationContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useNotification();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map(t => {
        let borderClass = 'border-blue-500 bg-white';
        let badgeBg = 'bg-blue-100 text-blue-700';

        if (t.type === 'error') {
          borderClass = 'border-red-500 bg-white shadow-red-500/10';
          badgeBg = 'bg-red-100 text-red-700';
        } else if (t.type === 'success') {
          borderClass = 'border-emerald-500 bg-white shadow-emerald-500/10';
          badgeBg = 'bg-emerald-100 text-emerald-700';
        } else if (t.type === 'warning') {
          borderClass = 'border-amber-500 bg-white shadow-amber-500/10';
          badgeBg = 'bg-amber-100 text-amber-700';
        }

        return (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-xl border-l-4 shadow-xl transition-all duration-300 transform translate-y-0 ${borderClass}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${badgeBg}`}>
                  {t.type}
                </span>
                <h4 className="text-sm font-semibold text-slate-900 mt-1">{t.title}</h4>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.message}</p>
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-slate-600 text-sm p-1"
              >
                ✕
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
