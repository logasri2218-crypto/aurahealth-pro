import React, { useState, useEffect } from 'react';
import type { User, Hospital, Donor, BloodRequest, OrganQueueItem } from '../../types';
import { dbService } from '../../services/databaseService';
import { useAuth } from '../../store/AuthContext';

interface SuperAdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ onNavigate }) => {
  const { user, approveUser } = useAuth();
  const [users, setUsers] = useState<User[]>(dbService.getUsers());
  const [hospitals, setHospitals] = useState<Hospital[]>(dbService.getHospitals());
  const [donors, setDonors] = useState<Donor[]>(dbService.getDonors());
  const [requests, setRequests] = useState<BloodRequest[]>(dbService.getBloodRequests({ includePendingApproval: true }));
  const [organQueue, setOrganQueue] = useState<OrganQueueItem[]>(dbService.getOrganQueue({ includePendingApproval: true }));
  const [activeTab, setActiveTab] = useState<'overview' | 'user_roles' | 'approvals' | 'hospitals' | 'donors' | 'requests' | 'organ_queue'>('overview');
  const [approvalMessage, setApprovalMessage] = useState<string | null>(null);

  useEffect(() => {
    setUsers([...dbService.getUsers()]);
    setRequests([...dbService.getBloodRequests({ includePendingApproval: true })]);
    setOrganQueue([...dbService.getOrganQueue({ includePendingApproval: true })]);
    return dbService.subscribe(() => {
      setUsers([...dbService.getUsers()]);
      setHospitals([...dbService.getHospitals()]);
      setDonors([...dbService.getDonors()]);
      setRequests([...dbService.getBloodRequests({ includePendingApproval: true })]);
      setOrganQueue([...dbService.getOrganQueue({ includePendingApproval: true })]);
    });
  }, []);

  const handleStatusChange = (reqId: string, status: any) => {
    dbService.updateBloodRequestStatus(reqId, status);
    setRequests([...dbService.getBloodRequests({ includePendingApproval: true })]);
  };

  const handleApproveUserAccount = async (usrId: string, name: string) => {
    await approveUser(usrId);
    dbService.approveUserAccount(usrId);
    setApprovalMessage(`✅ User account for ${name} approved successfully by Super Admin!`);
    setTimeout(() => setApprovalMessage(null), 4000);
  };

  const handleApproveBloodRequest = (reqId: string, patientName: string) => {
    dbService.approveBloodRequest(reqId);
    setApprovalMessage(`🟢 Emergency blood request for ${patientName} approved and broadcasted to all active donors!`);
    setTimeout(() => setApprovalMessage(null), 4000);
  };

  const handleApproveOrganCandidate = (candidateId: string, code: string) => {
    dbService.approveOrganCandidate(candidateId);
    setApprovalMessage(`🟣 Organ candidate ${code} approved and listed in regional transplant console.`);
    setTimeout(() => setApprovalMessage(null), 4000);
  };

  const handleRoleChange = (userId: string, newRole: any, name: string) => {
    dbService.updateUserRole(userId, newRole);
    setApprovalMessage(`🛡️ Role for ${name} updated to ${newRole.replace('_', ' ').toUpperCase()}`);
    setTimeout(() => setApprovalMessage(null), 4000);
  };

  const handleVerifyHospital = (hospId: string, name: string) => {
    dbService.verifyHospitalNode(hospId);
    setApprovalMessage(`🏥 Hospital Node "${name}" verified and authorized for cross-hospital dispatch.`);
    setTimeout(() => setApprovalMessage(null), 4000);
  };

  const handleSwitchToRolePortal = (targetRole: any) => {
    const routeMap: Record<string, string> = {
      donor: '/dashboard/donor',
      seeker: '/dashboard/seeker',
      hospital_admin: '/dashboard/hospital',
      organ_coordinator: '/dashboard/organ-coordinator',
      super_admin: '/dashboard/admin',
      public: '/'
    };
    onNavigate(routeMap[targetRole] || '/');
  };

  const pendingUsers = users.filter(u => !u.is_approved);
  const pendingHospitals = hospitals.filter(h => !h.is_verified);
  const pendingRequests = requests.filter(r => r.is_approved === false);
  const pendingOrganQueue = organQueue.filter(o => o.is_approved === false);
  const totalPending = pendingUsers.length + pendingHospitals.length + pendingRequests.length + pendingOrganQueue.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Super Admin Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-emerald-700/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs px-3 py-1 rounded-full border border-emerald-400/30 uppercase tracking-widest">
              👑 Master Super Admin Portal
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-3">Tamil Nadu Healthcare Control Center</h1>
          <p className="text-slate-300 text-xs mt-1 font-mono">
            Full system override authority across all regional hospital nodes, donors, and organ transplant queues.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/hospitals')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
          >
            + Add New Hospital Node
          </button>
        </div>
      </div>

      {approvalMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl shadow-sm animate-fadeIn">
          {approvalMessage}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 font-bold text-xs overflow-x-auto">
        {[
          { id: 'overview', label: '📊 Network Overview' },
          { id: 'user_roles', label: '🛡️ Role & Access Manager' },
          {
            id: 'approvals',
            label: totalPending > 0
              ? `👑 Super Admin Approvals (${totalPending} Pending ⏳)`
              : '👑 Super Admin Approvals (✓ All Clear)'
          },
          { id: 'hospitals', label: `🏥 Hospitals (${hospitals.length})` },
          { id: 'donors', label: `🩸 Donors (${donors.length})` },
          { id: 'requests', label: `🚨 Blood Requests (${requests.length})` },
          { id: 'organ_queue', label: `🧬 Organ Queue (${organQueue.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Total Hospitals</span>
            <p className="text-3xl font-extrabold text-slate-900">{hospitals.length}</p>
            <span className="text-[11px] text-emerald-600 font-semibold">100% Verified Nodes</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Registered Donors</span>
            <p className="text-3xl font-extrabold text-rose-600">{donors.length}</p>
            <span className="text-[11px] text-slate-500 font-mono">Active across TN Districts</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Active Blood Requests</span>
            <p className="text-3xl font-extrabold text-amber-600">{requests.length}</p>
            <span className="text-[11px] text-amber-700 font-semibold">Live Emergency Pipeline</span>
          </div>

          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <span className="text-xs text-slate-400 font-mono font-bold uppercase">Organ Queue Candidates</span>
            <p className="text-3xl font-extrabold text-purple-600">{organQueue.length}</p>
            <span className="text-[11px] text-purple-700 font-semibold">HLA Tissue Matched</span>
          </div>
        </div>
      )}

      {activeTab === 'user_roles' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span>🛡️ Role Permission & Access Control Center</span>
                  <span className="bg-purple-100 text-purple-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    SUPER ADMIN MASTER OVERRIDE
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Manage user roles, assign permissions, approve full access, or launch directly into any role's portal console.
                </p>
              </div>
            </div>

            {/* Role Hierarchy Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-emerald-400">👑 Super Admin</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded">Level 5 (Master)</span>
                </div>
                <p className="text-xs text-slate-300">Full system access: view all hospitals, blood stock, organ queues, donors, requests & manage user permissions.</p>
              </div>

              <div className="p-4 bg-blue-950 text-white rounded-2xl space-y-2 border border-blue-900">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-sky-400">🏥 Hospital Admin / 🧬 Organ Coordinator</span>
                  <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono px-2 py-0.5 rounded">Level 3-4 (Clinical)</span>
                </div>
                <p className="text-xs text-slate-300">Manage hospital blood inventory, fulfill emergency blood requests, list organ candidates & perform tissue matching.</p>
              </div>

              <div className="p-4 bg-rose-950 text-white rounded-2xl space-y-2 border border-rose-900">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-rose-400">🩸 Blood Donor / 🆘 Blood Seeker</span>
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 font-mono px-2 py-0.5 rounded">Level 1-2 (Public User)</span>
                </div>
                <p className="text-xs text-slate-300">Donate blood, manage availability status, track total donations, or post emergency blood requests with urgency levels.</p>
              </div>
            </div>

            {/* Active User Accounts Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs font-mono">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                    <th className="py-3 px-4">User Account</th>
                    <th className="py-3 px-4">Assigned Role & Change</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Approval Status</th>
                    <th className="py-3 px-4 text-right">Super Admin Portal Launch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div>{u.full_name || 'User Account'}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 font-bold">
                        <select
                          value={u.role}
                          onChange={e => handleRoleChange(u.id, e.target.value as any, u.full_name || u.email)}
                          className="bg-slate-100 border border-slate-300 rounded px-2 py-1 text-[11px] font-bold cursor-pointer text-slate-800 focus:outline-none"
                        >
                          <option value="super_admin">👑 super_admin</option>
                          <option value="hospital_admin">🏥 hospital_admin</option>
                          <option value="organ_coordinator">🧬 organ_coordinator</option>
                          <option value="donor">🩸 donor</option>
                          <option value="seeker">🆘 seeker</option>
                          <option value="public">🌐 public</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{u.town || 'Chennai'}</td>
                      <td className="py-3 px-4">
                        {u.is_approved ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            ✓ Authorized
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            ⏳ Pending Authorization
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleSwitchToRolePortal(u.role)}
                          className="px-3 py-1 bg-slate-900 text-white font-bold text-[11px] rounded-lg shadow-xs hover:bg-slate-800"
                        >
                          View Portal 🚀
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="space-y-6">
          {/* Section 1: Pending Approvals (Action Required) */}
          <div className="bg-amber-50/60 p-6 rounded-3xl border border-amber-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span>⏳ Pending Authorization Queue</span>
                  <span className="bg-amber-500 text-white text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {totalPending} ACTION REQUIRED
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Newly registered accounts, emergency blood requests, organ candidates & hospital nodes waiting for Super Admin approval.
                </p>
              </div>
            </div>

            {totalPending === 0 ? (
              <div className="p-6 bg-white rounded-2xl border border-amber-200/60 text-center space-y-2">
                <div className="text-2xl">🎉</div>
                <h4 className="text-sm font-bold text-slate-800">All System Requests Approved!</h4>
                <p className="text-xs text-slate-500 font-mono">
                  There are currently no pending accounts, requests, or hospital nodes waiting for Super Admin approval.
                </p>
              </div>
            ) : (
              <div className="border border-amber-200 bg-white rounded-2xl overflow-hidden text-xs font-mono shadow-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-amber-100/50 border-b border-amber-200 text-slate-600 uppercase text-[10px]">
                      <th className="py-3 px-4">Entity / Item</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">District</th>
                      <th className="py-3 px-4">Approval Status</th>
                      <th className="py-3 px-4 text-right">Super Admin Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingUsers.map(u => (
                      <tr key={u.id} className="bg-amber-50/20 hover:bg-amber-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          <div>{u.full_name || u.email}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{u.email}</div>
                        </td>
                        <td className="py-3 px-4 text-rose-600 font-bold uppercase">{u.role.replace('_', ' ')} Account</td>
                        <td className="py-3 px-4 text-slate-600">{u.town || 'Chennai'}</td>
                        <td className="py-3 px-4">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                            ⏳ Pending Authorization
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleApproveUserAccount(u.id, u.full_name || u.email)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1 ml-auto"
                          >
                            ✓ Approve & Grant Access
                          </button>
                        </td>
                      </tr>
                    ))}

                    {pendingRequests.map(r => (
                      <tr key={r.id} className="bg-rose-50/30 hover:bg-rose-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          <div>Emergency Blood Request ({r.blood_group})</div>
                          <div className="text-[10px] text-slate-500 font-normal">Patient: {r.patient_name} • {r.units_needed} Units</div>
                        </td>
                        <td className="py-3 px-4 text-red-600 font-bold uppercase">🚨 Blood Request ({r.urgency_level})</td>
                        <td className="py-3 px-4 text-slate-600">{r.town}</td>
                        <td className="py-3 px-4">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                            ⏳ Pending Donor Broadcast
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleApproveBloodRequest(r.id, r.patient_name)}
                            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1 ml-auto"
                          >
                            ✓ Approve & Broadcast Request
                          </button>
                        </td>
                      </tr>
                    ))}

                    {pendingOrganQueue.map(o => (
                      <tr key={o.id} className="bg-purple-50/30 hover:bg-purple-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          <div>Organ Queue Candidate ({o.organ_type.toUpperCase()})</div>
                          <div className="text-[10px] text-slate-500 font-normal">Code: {o.patient_code} • Blood {o.blood_group}</div>
                        </td>
                        <td className="py-3 px-4 text-purple-700 font-bold uppercase">🧬 Organ Candidate</td>
                        <td className="py-3 px-4 text-slate-600">{o.hospital_name}</td>
                        <td className="py-3 px-4">
                          <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-300 animate-pulse">
                            ⏳ Pending HLA Verification
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleApproveOrganCandidate(o.id, o.patient_code)}
                            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1 ml-auto"
                          >
                            ✓ Approve Organ Candidate
                          </button>
                        </td>
                      </tr>
                    ))}

                    {pendingHospitals.map(h => (
                      <tr key={h.id} className="bg-amber-50/20 hover:bg-amber-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">{h.name}</td>
                        <td className="py-3 px-4 text-[#0A5FBF] font-bold">Hospital Node</td>
                        <td className="py-3 px-4 text-slate-600">{h.town}</td>
                        <td className="py-3 px-4">
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                            ⏳ Pending Node Verification
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleVerifyHospital(h.id, h.name)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1 ml-auto"
                          >
                            ✓ Authorize Node & Network
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 2: Authorized & Active Accounts */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span>✅ Authorized & Active Entities ({users.filter(u => u.is_approved).length + hospitals.filter(h => h.is_verified).length})</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                VERIFIED ACTIVE NETWORK
              </span>
            </h3>

            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs font-mono">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                    <th className="py-3 px-4">Entity / Account</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Approval Status</th>
                    <th className="py-3 px-4 text-right">Super Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.filter(u => u.is_approved).map(u => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div>{u.full_name || u.email}</div>
                        <div className="text-[10px] text-slate-400 font-normal">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 text-rose-600 font-bold uppercase">{u.role.replace('_', ' ')}</td>
                      <td className="py-3 px-4 text-slate-600">{u.town || 'Chennai'}</td>
                      <td className="py-3 px-4">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          ✓ Approved & Access Granted
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleSwitchToRolePortal(u.role)}
                          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] rounded-lg shadow-xs"
                        >
                          View Portal 🚀
                        </button>
                      </td>
                    </tr>
                  ))}
                  {hospitals.filter(h => h.is_verified).map(h => (
                    <tr key={h.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">{h.name}</td>
                      <td className="py-3 px-4 text-[#0A5FBF] font-bold">Hospital Node</td>
                      <td className="py-3 px-4 text-slate-600">{h.town}</td>
                      <td className="py-3 px-4">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          ✓ Verified Hospital Node
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleSwitchToRolePortal('hospital_admin')}
                          className="px-3 py-1 bg-[#0A5FBF] hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg shadow-xs"
                        >
                          View Node 🏥
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hospitals' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Hospital Name</th>
                <th className="py-3 px-2">District</th>
                <th className="py-3 px-2">ICU Beds</th>
                <th className="py-3 px-2">Blood Bank</th>
                <th className="py-3 px-2">Organ Center</th>
                <th className="py-3 px-2">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hospitals.map(h => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{h.name}</td>
                  <td className="py-3 px-2 text-slate-600">{h.town}</td>
                  <td className="py-3 px-2 font-extrabold text-emerald-600">{h.icu_beds_available} Beds</td>
                  <td className="py-3 px-2">{h.blood_bank_available ? '✅ Yes' : '❌ No'}</td>
                  <td className="py-3 px-2">{h.organ_center_available ? '✅ Yes' : '❌ No'}</td>
                  <td className="py-3 px-2 text-slate-500">{h.emergency_phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'donors' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Full Name</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">District</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2">Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {donors.map(d => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{d.full_name}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{d.blood_group}</td>
                  <td className="py-3 px-2 text-slate-600">{d.town}</td>
                  <td className="py-3 px-2">{d.is_available ? '🟢 Available' : '🔴 Unavailable'}</td>
                  <td className="py-3 px-2 font-bold text-amber-600">{d.badge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Patient Code</th>
                <th className="py-3 px-2">Hospital</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">Units</th>
                <th className="py-3 px-2">Approval</th>
                <th className="py-3 px-2">Dynamic Status</th>
                <th className="py-3 px-2 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-slate-900">{r.patient_name}</td>
                  <td className="py-3 px-2 text-slate-600">{r.hospital_name}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{r.blood_group}</td>
                  <td className="py-3 px-2">{r.units_needed} Units ({r.units_fulfilled || 0} Fulfilled)</td>
                  <td className="py-3 px-2">
                    {r.is_approved === false ? (
                      <button
                        onClick={() => handleApproveBloodRequest(r.id, r.patient_name)}
                        className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] rounded-lg shadow-xs"
                      >
                        ✓ Approve Request
                      </button>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ✓ Broadcasted
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    <select
                      value={r.status}
                      onChange={e => handleStatusChange(r.id, e.target.value as any)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-xs border focus:outline-none cursor-pointer ${
                        r.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : r.status === 'accepted'
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : r.status === 'cancelled'
                          ? 'bg-slate-100 text-slate-600 border-slate-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="accepted">✅ Accepted</option>
                      <option value="completed">🎉 Completed</option>
                      <option value="cancelled">❌ Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 px-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      {r.status !== 'accepted' && (
                        <button
                          onClick={() => handleStatusChange(r.id, 'accepted')}
                          className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-md shadow-xs"
                        >
                          Accept
                        </button>
                      )}
                      {r.status !== 'completed' && (
                        <button
                          onClick={() => handleStatusChange(r.id, 'completed')}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-md shadow-xs"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'organ_queue' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                <th className="py-3 px-2">Patient Code</th>
                <th className="py-3 px-2">Organ Type</th>
                <th className="py-3 px-2">Blood Group</th>
                <th className="py-3 px-2">HLA Typing</th>
                <th className="py-3 px-2">Urgency Score</th>
                <th className="py-3 px-2">Approval</th>
                <th className="py-3 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {organQueue.map(o => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="py-3 px-2 font-bold text-purple-900">{o.patient_code}</td>
                  <td className="py-3 px-2 font-bold capitalize text-slate-900">{o.organ_type}</td>
                  <td className="py-3 px-2 font-extrabold text-rose-600">{o.blood_group}</td>
                  <td className="py-3 px-2 text-slate-500">{o.hla_tissue_type}</td>
                  <td className="py-3 px-2 font-bold text-amber-600">Level {o.urgency_score}</td>
                  <td className="py-3 px-2">
                    {o.is_approved === false ? (
                      <button
                        onClick={() => handleApproveOrganCandidate(o.id, o.patient_code)}
                        className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] rounded-lg shadow-xs"
                      >
                        ✓ Approve Candidate
                      </button>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ✓ Authorized
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2 capitalize">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
