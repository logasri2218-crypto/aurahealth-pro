import React from 'react';

export const FAQPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Healthcare Donation FAQ</h1>
        <p className="text-slate-500 text-sm">Medical guidelines for blood donors, recipients, and partner hospitals.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div className="space-y-2">
          <h3 className="font-bold text-base text-slate-900">What is Universal Donor blood?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            O-Negative blood can be transfused to patients of any blood group in emergency trauma situations when there is no time to test the patient’s blood type.
          </p>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="font-bold text-base text-slate-900">How does HLA tissue matching work for organ donation?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            HLA (Human Leukocyte Antigen) proteins are matched between donor and recipient to prevent immune rejection. Our system calculates compatibility scores ranging from 0% to 100%.
          </p>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="font-bold text-base text-slate-900">How are cross-town dispatches authorized?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Cross-town dispatches require dual medical sign-off from both the source hospital trauma lead and target hospital recipient doctor before cold-chain transport is dispatched.
          </p>
        </div>
      </div>
    </div>
  );
};
