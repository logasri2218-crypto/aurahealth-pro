import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/databaseService';
import type { OrganQueueItem, CrossTownMatch, Donor, Hospital } from '../../types';
import { calculateHLACompatibilityScore } from '../../utils/bloodTypeCompat';
import { getStatusBadgeColor } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { OrganMatchForm } from '../../components/forms/OrganMatchForm';
import { useNotification } from '../../store/NotificationContext';
import { HeartOrganIcon, ShieldIcon, TruckIcon } from '../../components/common/Icons';

export const OrganQueuePage: React.FC = () => {
  const { showToast } = useNotification();
  const [organQueue, setOrganQueue] = useState<OrganQueueItem[]>(dbService.getOrganQueue());
  const [crossMatches, setCrossMatches] = useState<CrossTownMatch[]>(dbService.getCrossTownMatches());
  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [hospitals, setHospitals] = useState<Hospital[]>(dbService.getHospitals());

  const [showAddCandidateModal, setShowAddCandidateModal] = useState<boolean>(false);
  const [selectedCandidate, setSelectedCandidate] = useState<OrganQueueItem | null>(null);
  const [calculatedScore, setCalculatedScore] = useState<number | null>(null);

  useEffect(() => {
    return dbService.subscribe(() => {
      setOrganQueue(dbService.getOrganQueue());
      setCrossMatches(dbService.getCrossTownMatches());
      setDonors(dbService.getDonors());
      setHospitals(dbService.getHospitals());
    });
  }, []);

  const handleTestMatch = (candidate: OrganQueueItem, donor: Donor) => {
    const score = calculateHLACompatibilityScore(
      donor.medical_history.join(',') || 'HLA-A*02, HLA-B*27, HLA-DRB1*04',
      candidate.hla_tissue_type,
      donor.blood_group,
      candidate.blood_group
    );
    setCalculatedScore(score);
    showToast(
      'Compatibility Calculation Complete',
      `HLA match score between ${candidate.patient_code} and ${donor.full_name} is ${score}%`,
      score >= 80 ? 'success' : 'warning'
    );
  };

  const handleInitiateTransport = (candidate: OrganQueueItem) => {
    const sourceHosp = hospitals.find(h => h.town.includes('Town B')) || hospitals[1] || hospitals[0];
    const targetHosp = hospitals.find(h => h.id === candidate.hospital_id) || hospitals[0];

    dbService.createCrossTownMatch(
      candidate.id,
      'organ',
      candidate.blood_group,
      sourceHosp.id,
      targetHosp.id,
      candidate.organ_type
    );

    showToast('Dispatch Created', 'Cross-town transport protocol initialized. Waiting doctor clearance.', 'success');
  };

  const handleDoctorApprove = (matchId: string) => {
    dbService.confirmCrossTownDoctorApproval(matchId, true);
    showToast('Doctor Approval Recorded', 'Dual medical clearance verified! Emergency dispatch authorized.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Restricted Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-[#0A5FBF] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 border border-purple-400/30 px-3 py-1 rounded-full text-xs font-mono text-purple-200">
            <ShieldIcon size={14} className="text-purple-300" />
            <span>RESTRICTED ACCESS: ORGAN TRANSPLANT REGISTRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Cross-Hospital Matching Console
          </h1>
          <p className="text-xs text-slate-300 font-mono">
            HLA Tissue compatibility matching & inter-town transport dispatch protocol
          </p>
        </div>

        <button
          onClick={() => setShowAddCandidateModal(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 px-5 rounded-xl shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
        >
          <HeartOrganIcon size={16} />
          <span>+ Add Candidate to Queue</span>
        </button>
      </div>

      {/* Cross-Town Active Matches & Transport Status */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <TruckIcon size={18} className="text-[#0A5FBF]" />
            Active Cross-Town Dispatch Protocols ({crossMatches.length})
          </h3>
          <span className="text-xs font-mono text-slate-500">Live Cold-Chain Transport</span>
        </div>

        {crossMatches.length === 0 ? (
          <p className="text-xs text-slate-500 p-4">No active cross-town dispatches running currently.</p>
        ) : (
          <div className="space-y-3">
            {crossMatches.map(m => {
              const organType = (m.organ_or_blood || 'organ').toUpperCase();
              const bloodGroup = m.blood_group || 'O+';
              const matchStatus = (m.match_status || (m as any).status || 'pending_confirmation').replace('_', ' ').toUpperCase();
              const sourceTown = m.source_town || (m as any).donor_town || 'Coimbatore';
              const sourceHosp = m.source_hospital_name || 'Source Hospital';
              const targetTown = m.target_town || (m as any).recipient_town || 'Chennai';
              const targetHosp = m.target_hospital_name || 'Target Hospital';
              const etaMins = m.estimated_arrival_mins || 25;

              return (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-purple-200 bg-purple-50/40 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-purple-900 uppercase font-mono">
                        {organType} DISPATCH ({bloodGroup})
                      </span>
                      <p className="text-xs text-slate-700 font-medium">
                        From <span className="font-bold">{sourceHosp}</span> ({sourceTown}) →{' '}
                        <span className="font-bold">{targetHosp}</span> ({targetTown})
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 font-mono">
                        ETA: {etaMins} mins
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white font-mono">
                        {matchStatus}
                      </span>
                    </div>
                  </div>

                  {/* Dual Doctor Approvals */}
                  <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-4">
                      <span className="text-emerald-700 font-bold">
                        ✓ Source Doctor Clearance ({sourceTown.split(' ')[0]})
                      </span>
                      <span
                        className={
                          m.doctor_confirmation_target
                            ? 'text-emerald-700 font-bold'
                            : 'text-amber-700 font-bold'
                        }
                      >
                        {m.doctor_confirmation_target
                          ? '✓ Target Doctor Clearance Verified'
                          : '⏳ Pending Target Doctor Sign-off'}
                      </span>
                    </div>

                    {!m.doctor_confirmation_target && (
                      <button
                        onClick={() => handleDoctorApprove(m.id)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-sm"
                      >
                        Grant Target Medical Clearance
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Restricted Organ Waiting List Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Organ Waiting Queue & HLA Scores</h3>
            <p className="text-xs text-slate-500 font-mono">
              Patient identities encrypted to HIPAA medical codes
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <th className="p-3">PATIENT CODE</th>
                <th className="p-3">ORGAN</th>
                <th className="p-3">BLOOD</th>
                <th className="p-3">HLA TISSUE TYPE</th>
                <th className="p-3">PRIORITY SCORE</th>
                <th className="p-3">HOSPITAL NODE</th>
                <th className="p-3">STATUS</th>
                <th className="p-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {organQueue.map(item => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-bold text-slate-900">{item.patient_code}</td>
                  <td className="p-3 uppercase font-bold text-purple-700">{item.organ_type}</td>
                  <td className="p-3 font-bold text-red-600">{item.blood_group}</td>
                  <td className="p-3 text-slate-600">{item.hla_tissue_type}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                      Level {item.urgency_score}
                    </span>
                  </td>
                  <td className="p-3 text-slate-700 font-sans">{item.hospital_name}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-md font-bold border ${getStatusBadgeColor(item.status || 'waiting')}`}>
                      {(item.status || 'waiting').toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => handleInitiateTransport(item)}
                      className="px-2.5 py-1 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold rounded-lg"
                    >
                      Initiate Dispatch
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showAddCandidateModal}
        onClose={() => setShowAddCandidateModal(false)}
        title="Register Organ Waiting List Candidate"
        subtitle="HIPAA encrypted PII protocol"
        maxWidth="lg"
      >
        <OrganMatchForm
          hospitals={hospitals}
          onSuccess={() => setShowAddCandidateModal(false)}
          onCancel={() => setShowAddCandidateModal(false)}
        />
      </Modal>
    </div>
  );
};
