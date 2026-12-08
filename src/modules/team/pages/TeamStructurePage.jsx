import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Plus,
  RotateCcw,
  CheckCircle2,
  Undo2,
  Landmark,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import { LoadingState } from '../../../components/common/Loader';
import OrgChartNode from '../components/OrgChartNode';
import TeamTableView from '../components/TeamTableView';
import AddMemberModal from '../components/AddMemberModal';
import MemberDetailModal from '../components/MemberDetailModal';
import BankVerificationDrawer from '../components/BankVerificationDrawer';
import { mapTreeToOrgData, teamService } from '../services/team.service';
import { bankVerificationService } from '../services/bankVerification.service';
import { api } from '../../../services/api';

const EMPTY_ORG = { admin: { id: 'admin-cbsg', title: 'CBSG Finance Limited · Admin', subtitle: '' }, leftColumn: [], rightColumn: [] };

export function TeamStructurePage() {
  const [viewMode, setViewMode] = useState('org'); // 'org' | 'table'
  const [orgData, setOrgData] = useState(EMPTY_ORG);
  const [metrics, setMetrics] = useState(() => teamService.getMetrics());
  const [flatMembers, setFlatMembers] = useState(() => teamService.getAllMembersFlat(EMPTY_ORG));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const [pendingBankCount, setPendingBankCount] = useState(0);

  // History for Undo (local reorder only — server mutations refetch instead)
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState(null); // { message, type }

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 4500);
  };

  const applyOrgData = (newOrgData) => {
    setOrgData(newOrgData);
    setMetrics(teamService.calculateMetrics(newOrgData));
    setFlatMembers(teamService.getAllMembersFlat(newOrgData));
  };

  const fetchTree = useCallback(async (signal) => {
    try {
      setLoading(true);
      setLoadError('');
      const tree = await teamService.getTeamTree(signal);
      if (signal?.aborted) return;
      applyOrgData(mapTreeToOrgData(tree));
    } catch (err) {
      if (!signal?.aborted) {
        setLoadError(err.message || 'Failed to load team structure.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTree(controller.signal);
    return () => controller.abort();
  }, [fetchTree]);

  useEffect(() => {
    const controller = new AbortController();
    bankVerificationService
      .list({ status: 'pending' }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setPendingBankCount(data?.meta?.pending || 0);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setPendingBankCount(0);
      });
    return () => controller.abort();
  }, [isBankDrawerOpen]);

  // Reassign an agent via API, then refresh the tree
  const patchAgent = async (agentId, payload, successMsg) => {
    try {
      await api.patch(`/admin/agents/${agentId}`, payload);
      await fetchTree();
      showToast(successMsg);
      return true;
    } catch (err) {
      showToast(err.message || 'Update failed');
      return false;
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setOrgData(previous);
    setMetrics(teamService.calculateMetrics(previous));
    setFlatMembers(teamService.getAllMembersFlat(previous));
    showToast('Reverted hierarchy to previous state');
  };

  const handleResetHierarchy = () => {
    fetchTree();
    showToast('Team structure refreshed');
  };

  // Quick action from modal or menu
  const handleQuickMoveExec = async (execId, targetLeadId) => {
    await patchAgent(execId, { teamLeadId: targetLeadId }, 'Executive reassigned');
  };

  const handleQuickDemoteLead = async (leadId, targetLeadId) => {
    await patchAgent(
      leadId,
      { role: 'executive_manager', teamLeadId: targetLeadId },
      'Demoted to Executive Manager'
    );
  };

  // All current team leads for dropdown selects
  const allCurrentLeads = [...orgData.leftColumn, ...orgData.rightColumn];

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Team & Incentives', 'Team Structure']}
        title="Team structure"
        subtitle="Team Lead → Executive Manager"
        actions={
          <>
            {/* Team Leaders & Executives Counts */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm">
              <Users className="w-3.5 h-3.5 text-[#f5bc5b]" />
              <span className="text-white/75">Team Leaders:</span>
              <span className="font-bold text-white">{metrics.teamLeaders}</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm">
              <UserCheck className="w-3.5 h-3.5 text-[#f5bc5b]" />
              <span className="text-white/75">Executives:</span>
              <span className="font-bold text-white">{metrics.executives}</span>
            </div>

            {/* View Mode Toggle: Org chart / Table */}
            <div className="inline-flex p-1 bg-white/10 rounded-xl border border-white/20 text-xs backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setViewMode('org')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  viewMode === 'org'
                    ? 'bg-white/20 text-white shadow-xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Org chart
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white/20 text-white shadow-xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Table
              </button>
            </div>

            {/* Undo Button */}
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded-xl text-xs font-semibold transition-colors backdrop-blur-sm cursor-pointer"
                title="Undo last change"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            )}

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleResetHierarchy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 border border-white/20 text-white/80 rounded-xl text-xs font-semibold transition-colors backdrop-blur-sm cursor-pointer"
              title="Reset to default hierarchy"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBankDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded-xl text-xs font-semibold transition-colors backdrop-blur-sm cursor-pointer"
              title="Verify team bank accounts"
            >
              <Landmark className="w-3.5 h-3.5 text-[#f5bc5b]" />
              <span>Bank verify</span>
              {pendingBankCount > 0 && (
                <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-[#c88a29] px-1.5 py-0.5 text-[10px] font-bold text-[#2c1b15]">
                  {pendingBankCount}
                </span>
              )}
            </button>

            {/* + Add Member Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add member</span>
            </button>
          </>
        }
        className="mb-5"
      />
      <div className="space-y-6 max-w-7xl mx-auto pb-16">

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs py-16">
            <LoadingState label="Loading team structure..." />
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-12 text-center">
            <p className="text-xs text-rose-600 mb-3">{loadError}</p>
            <button
              type="button"
              onClick={fetchTree}
              className="px-4 py-2 bg-[#2c1b15] text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
        <>
        {/* View Switch: Org Chart vs Table View */}
        {viewMode === 'table' ? (
          <TeamTableView members={flatMembers} onSelectMember={(m) => setSelectedMember(m)} />
        ) : (
          /* Org Chart View Canvas */
          <div className="pt-2">
            {/* Center Root Node: CBSG Finance Limited · Admin */}
            <div className="flex flex-col items-center">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-[#261611] text-white rounded-2xl shadow-md border border-[#3e261f] select-none">
                {/* 4-bar ascending logo icon */}
                <div className="flex items-end gap-0.5 h-4.5 shrink-0">
                  <div className="w-1 h-2 bg-[#d97706] rounded-xs" />
                  <div className="w-1 h-3 bg-[#eab308] rounded-xs" />
                  <div className="w-1 h-4 bg-[#f59e0b] rounded-xs" />
                  <div className="w-1 h-4.5 bg-[#fbbf24] rounded-xs" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold tracking-wide text-white">
                    {orgData.admin.title}
                  </div>
                  <div className="text-[10.5px] text-[#e8cba6] font-medium">
                    {orgData.admin.subtitle}
                  </div>
                </div>
              </div>

              {/* Connecting Tree Lines */}
              <div className="w-0.5 h-6 bg-[#d8d0c2]" />

              {/* Horizontal Crossbar across the two columns */}
              <div className="hidden lg:block w-[52%] h-0.5 bg-[#d8d0c2] relative">
                {/* Left vertical connector down to Left Column */}
                <div className="absolute left-0 top-0 w-0.5 h-6 bg-[#d8d0c2]" />
                {/* Right vertical connector down to Right Column */}
                <div className="absolute right-0 top-0 w-0.5 h-6 bg-[#d8d0c2]" />
              </div>
            </div>

            {/* Two-Column Grid: Left & Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 pt-4 lg:pt-6">
              {/* Left Column */}
              <div className="space-y-6">
                {orgData.leftColumn.map((lead) => (
                  <OrgChartNode
                    key={lead.id}
                    lead={lead}
                    onSelectMember={(m) => setSelectedMember(m)}
                    onQuickMoveExec={handleQuickMoveExec}
                    onQuickDemoteLead={handleQuickDemoteLead}
                    allLeads={allCurrentLeads}
                  />
                ))}
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {orgData.rightColumn.map((lead) => (
                  <OrgChartNode
                    key={lead.id}
                    lead={lead}
                    onSelectMember={(m) => setSelectedMember(m)}
                    onQuickMoveExec={handleQuickMoveExec}
                    onQuickDemoteLead={handleQuickDemoteLead}
                    allLeads={allCurrentLeads}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        </>
        )}

        {/* Floating Toast Notification with Undo */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#261611] text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#3e261f] flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
            <CheckCircle2 className="w-4 h-4 text-[#d9aa5b] shrink-0" />
            <span className="text-xs font-medium text-stone-100">{toast}</span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleUndo}
                className="ml-2 text-xs font-bold text-[#d9aa5b] hover:text-[#f8d488] transition-colors underline cursor-pointer"
              >
                Undo
              </button>
            )}
          </div>
        )}

        {/* Add Member Modal */}
        <AddMemberModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdded={fetchTree}
        />

        {/* Member Details Modal */}
        <MemberDetailModal
          key={selectedMember?.id || 'none'}
          member={selectedMember}
          isOpen={Boolean(selectedMember)}
          onClose={() => setSelectedMember(null)}
          allLeads={allCurrentLeads}
          onUpdated={fetchTree}
        />

        <BankVerificationDrawer
          isOpen={isBankDrawerOpen}
          onClose={() => setIsBankDrawerOpen(false)}
        />
      </div>
    </DashboardLayout>
  );
}

export default TeamStructurePage;
