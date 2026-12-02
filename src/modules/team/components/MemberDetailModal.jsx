import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Building,
  Award,
  Users,
  Coins,
  ArrowRight,
  UserCheck,
  Mail,
  Phone,
  Pencil,
  Calendar,
  Landmark,
  Shield,
  Check,
  Upload,
  Loader2,
  Target,
} from 'lucide-react';
import { toast } from 'react-toastify';
import CustomSelect from '../../../components/common/CustomSelect';
import { api } from '../../../services/api';
import { ROUTES } from '../../../utils/constants';

const STATUS_BADGE = {
  active: 'bg-[#e7f7ed] text-[#0f7642]',
  inactive: 'bg-[#fef1db] text-[#b46500]',
  blocked: 'bg-[#fee2e2] text-[#b91c1c]',
};

const ROLE_OPTIONS = [
  { value: 'executive_manager', label: 'Executive Manager' },
  { value: 'team_lead', label: 'Team Lead' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'blocked', label: 'Blocked' },
];

const TARGET_ROLE_MAP = {
  executive_manager: 'EXECUTIVE_MANAGER',
  team_lead: 'TEAM_LEAD',
};

const levelRank = (levelNo = '') => {
  const match = String(levelNo).match(/(\d+)/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const toEditForm = (agent, member) => ({
  name: agent?.name ?? member?.name ?? '',
  email: agent?.email ?? '',
  phone: agent?.phone ?? '',
  role:
    agent?.role ||
    (member?.role === 'Team Lead' ? 'team_lead' : 'executive_manager'),
  status: agent?.status || 'active',
  branchId: agent?.branchId ? String(agent.branchId) : '',
  targetId: agent?.targetId ? String(agent.targetId) : '',
  teamLeadId: agent?.teamLeadId ? String(agent.teamLeadId) : '',
});

export function MemberDetailModal({
  member,
  onClose,
  allLeads = [],
  onReassignExec,
  onPromoteExec,
  onDemoteLead,
  onUpdated,
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [agent, setAgent] = useState(null);
  const [branches, setBranches] = useState([]);
  const [targets, setTargets] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(
    Boolean(member?.id && member.id !== 'unassigned-lead')
  );

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => toEditForm(null, member));
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!member?.id || member.id === 'unassigned-lead') return;

    let active = true;
    Promise.all([
      api.get(`/admin/agents/${member.id}`),
      api.get('/admin/branches'),
      api.get('/admin/targets', { params: { limit: 50 } }),
    ])
      .then(([agentRes, branchRes, targetRes]) => {
        if (!active) return;
        const fullAgent = agentRes.data?.data || null;
        const branchList = branchRes.data?.data || [];
        const rawTargets = targetRes.data?.data;
        const targetList = Array.isArray(rawTargets)
          ? rawTargets
          : rawTargets?.targets || [];

        setAgent(fullAgent);
        setBranches(branchList);
        setTargets(targetList);
        setForm(toEditForm(fullAgent, member));
      })
      .catch(() => {
        // Fallback cleanly to summary member props if detail fetch fails
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });

    return () => {
      active = false;
    };
  }, [member]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const branchName = useMemo(() => {
    if (agent?.branchId) {
      const matched = branches.find(
        (b) => String(b._id || b.id) === String(agent.branchId)
      );
      if (matched) {
        return matched.city ? `${matched.name} (${matched.city})` : matched.name;
      }
    }
    return member?.branch && member.branch !== '—'
      ? `${member.branch} Branch`
      : 'Not assigned';
  }, [agent, branches, member]);

  const targetObj = useMemo(() => {
    if (!agent?.targetId) return null;
    return targets.find((t) => String(t.id || t._id) === String(agent.targetId)) || null;
  }, [agent, targets]);

  const reportsToName = useMemo(() => {
    if ((agent?.role || (member?.role === 'Team Lead' ? 'team_lead' : 'executive_manager')) === 'team_lead') {
      return 'CBSG Admin';
    }
    if (agent?.teamLeadId) {
      const lead = allLeads.find((l) => String(l.id) === String(agent.teamLeadId));
      if (lead) return lead.name;
    }
    return member?.reportsTo || 'CBSG Admin';
  }, [agent, allLeads, member]);

  if (!member) return null;

  const effectiveRole =
    agent?.role ||
    (member.role === 'Team Lead' ? 'team_lead' : 'executive_manager');
  const isTeamLead = effectiveRole === 'team_lead';
  const availableLeads = allLeads.filter(
    (l) => l.id !== member.id && l.id !== 'unassigned-lead'
  );
  const displayStatus = agent?.status || 'active';
  const displayAvatar = photoPreview || agent?.photo || member.avatar;
  const displayName = agent?.name || member.name;
  const displayCode = agent?.employeeId || member.code;

  const roleTargets = targets
    .filter(
      (t) =>
        t.isActive !== false &&
        (t.role === TARGET_ROLE_MAP[form.role] ||
          (form.role === 'executive_manager' && t.role === 'MANAGER'))
    )
    .sort((a, b) => levelRank(a.levelNo) - levelRank(b.levelNo));

  const openEdit = () => {
    setForm(toEditForm(agent, member));
    setPhotoFile(null);
    setPhotoPreview('');
    setIsEditing(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();

    if (trimmedName.length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    if (!trimmedEmail) {
      toast.error('Email is required.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
      toast.error('Phone number must be a valid 10-digit number.');
      return;
    }
    if (form.role === 'executive_manager' && !form.teamLeadId) {
      toast.error('Please select a Team Lead this Executive Manager reports to.');
      return;
    }

    setSaving(true);
    try {
      let response;
      if (photoFile) {
        const body = new FormData();
        body.append('name', trimmedName);
        body.append('email', trimmedEmail);
        body.append('phone', trimmedPhone);
        body.append('role', form.role);
        body.append('status', form.status);
        if (form.branchId) body.append('branchId', form.branchId);
        if (form.targetId) body.append('targetId', form.targetId);
        if (form.role === 'executive_manager' && form.teamLeadId) {
          body.append('teamLeadId', form.teamLeadId);
        }
        body.append('photo', photoFile);
        response = await api.patch(`/admin/agents/${member.id}`, body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        response = await api.patch(`/admin/agents/${member.id}`, {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          role: form.role,
          status: form.status,
          branchId: form.branchId || null,
          targetId: form.targetId || null,
          teamLeadId:
            form.role === 'executive_manager' ? form.teamLeadId || null : null,
        });
      }

      const updated = response.data?.data || null;
      if (updated) setAgent(updated);
      setIsEditing(false);
      setPhotoFile(null);
      toast.success('Member details updated successfully.');
      await onUpdated?.();
    } catch (err) {
      toast.error(err.message || 'Failed to update member details.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]';
  const labelCls = 'block text-[11px] font-semibold text-[#61554d] mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-[#e8e2d5] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#f2ede4] flex items-center justify-between bg-[#faf8f4] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={displayAvatar}
              alt={displayName}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-[#e8e2d5] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[#2c1b15] truncate">
                  {displayName}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    isTeamLead
                      ? 'bg-[#2c1b15] text-white'
                      : 'bg-[#eef2f6] text-[#334155]'
                  }`}
                >
                  {isTeamLead ? 'Team Lead' : 'Executive Manager'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                    STATUS_BADGE[displayStatus] || 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {displayStatus}
                </span>
              </div>
              <p className="text-[11px] font-mono text-[#8f8278] mt-0.5">
                {displayCode}
                {agent?.email ? ` · ${agent.email}` : ''}
                {agent?.phone ? ` · ${agent.phone}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isEditing && member.id !== 'unassigned-lead' && (
              <button
                type="button"
                onClick={openEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e0d6c5] bg-white hover:bg-[#f6f1e6] text-xs font-semibold text-[#2c1b15] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[#c88a29]" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
          {loadingDetails && (
            <div className="flex items-center gap-2 text-[11px] text-[#8f8278]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading full agent details…</span>
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Photo Upload */}
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#faf7f2] border border-[#efe9dc]">
                <img
                  src={displayAvatar}
                  alt={form.name || displayName}
                  className="w-14 h-14 rounded-full object-cover border border-[#ded8cb]"
                />
                <div className="flex-1">
                  <p className="font-semibold text-[#2c1b15]">Profile Photo</p>
                  <p className="text-[11px] text-[#8f8278]">
                    JPEG, PNG, or WebP (max 5 MB)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#e0d6c5] bg-white hover:bg-[#f6f1e6] text-xs font-semibold text-[#2c1b15] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Role *</label>
                  <CustomSelect
                    variant="surface"
                    value={form.role}
                    onChange={(val) =>
                      setForm((prev) => ({
                        ...prev,
                        role: val,
                        targetId: '',
                        teamLeadId: val === 'team_lead' ? '' : prev.teamLeadId,
                      }))
                    }
                    ariaLabel="Role"
                    options={ROLE_OPTIONS}
                    className="w-full bg-white text-xs"
                  />
                </div>
                <div>
                  <label className={labelCls}>Account Status *</label>
                  <CustomSelect
                    variant="surface"
                    value={form.status}
                    onChange={(val) =>
                      setForm((prev) => ({ ...prev, status: val }))
                    }
                    ariaLabel="Account Status"
                    options={STATUS_OPTIONS}
                    className="w-full bg-white text-xs"
                  />
                </div>
                <div>
                  <label className={labelCls}>Branch</label>
                  <CustomSelect
                    variant="surface"
                    value={form.branchId}
                    onChange={(val) =>
                      setForm((prev) => ({ ...prev, branchId: val }))
                    }
                    ariaLabel="Branch"
                    options={[
                      { value: '', label: 'Not assigned' },
                      ...branches.map((b) => ({
                        value: b._id || b.id,
                        label: b.city ? `${b.name} (${b.city})` : b.name,
                      })),
                    ]}
                    className="w-full bg-white text-xs"
                  />
                </div>
                <div>
                  <label className={labelCls}>Target Level</label>
                  <CustomSelect
                    variant="surface"
                    value={form.targetId}
                    onChange={(val) =>
                      setForm((prev) => ({ ...prev, targetId: val }))
                    }
                    ariaLabel="Target Level"
                    options={[
                      { value: '', label: 'No target assigned' },
                      ...roleTargets.map((t) => ({
                        value: t.id || t._id,
                        label: `${t.levelNo} · ${t.name}`,
                      })),
                    ]}
                    className="w-full bg-white text-xs"
                  />
                </div>
                {form.role === 'executive_manager' && (
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Reports To (Team Lead)</label>
                    <CustomSelect
                      variant="surface"
                      value={form.teamLeadId}
                      onChange={(val) =>
                        setForm((prev) => ({ ...prev, teamLeadId: val }))
                      }
                      ariaLabel="Reports To"
                      options={[
                        { value: '', label: 'Unassigned' },
                        ...availableLeads.map((lead) => ({
                          value: lead.id,
                          label: `${lead.name} (${lead.branch})`,
                        })),
                      ]}
                      className="w-full bg-white text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#f2ede4] flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setIsEditing(false);
                    setPhotoFile(null);
                    setPhotoPreview('');
                  }}
                  className="px-4 py-2 border border-[#e8e2d5] rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving…' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Key Metric Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 bg-[#faf7f2] rounded-2xl border border-[#f0eae0] text-center">
                <div>
                  <div className="text-[10px] text-[#8f8278] font-medium">
                    Customers
                  </div>
                  <div className="text-sm font-bold text-[#2c1b15] mt-0.5">
                    {agent?.totalCustomer ?? member.customers}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8f8278] font-medium">
                    Deposit Volume
                  </div>
                  <div className="text-sm font-bold text-[#2c1b15] mt-0.5">
                    {agent?.totalSaving != null
                      ? `₹${Number(agent.totalSaving).toLocaleString('en-IN')}`
                      : member.volume}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8f8278] font-medium">
                    Incentives
                  </div>
                  <div className="text-sm font-bold text-[#9e6212] mt-0.5">
                    {member.incentives}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8f8278] font-medium">
                    Target Level
                  </div>
                  <div className="text-xs font-bold text-[#2c1b15] mt-1">
                    {targetObj
                      ? `${targetObj.levelNo} · ${targetObj.name}`
                      : 'Not assigned'}
                  </div>
                </div>
              </div>

              {/* Full Profile Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#f0eae0] bg-white p-4">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Email
                    </span>
                    <span className="font-semibold text-[#2c1b15] break-all">
                      {agent?.email || '—'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Phone
                    </span>
                    <span className="font-mono font-semibold text-[#2c1b15]">
                      {agent?.phone || '—'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Building className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Branch Location
                    </span>
                    <span className="font-semibold text-[#2c1b15]">
                      {branchName}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Users className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Reports To
                    </span>
                    <span className="font-semibold text-[#2c1b15]">
                      {reportsToName}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Target className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Assigned Target
                    </span>
                    <span className="font-semibold text-[#2c1b15]">
                      {targetObj
                        ? `${targetObj.levelNo} · ${targetObj.name} (₹${Number(
                            targetObj.amount || 0
                          ).toLocaleString('en-IN')})`
                        : 'Not assigned'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Shield className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Status & Payout
                    </span>
                    <span className="font-semibold text-[#2c1b15] capitalize">
                      {displayStatus} · Disbursed Monthly
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Landmark className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Bank Account
                    </span>
                    <span className="font-semibold text-[#2c1b15]">
                      {agent?.bankName
                        ? `${agent.bankName} · ${agent.accountNumber || '—'}${
                            agent.ifscCode ? ` (${agent.ifscCode})` : ''
                          }`
                        : 'Not added'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-3.5 h-3.5 text-[#c88a29] mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wide text-[#8f8278]">
                      Joined On
                    </span>
                    <span className="font-semibold text-[#2c1b15]">
                      {formatDate(agent?.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct Reports / Customers */}
              {isTeamLead && Array.isArray(member.subordinates) && (
                <div className="p-3.5 rounded-2xl border border-[#f0eae0] bg-[#fcfaf6] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#2c1b15] flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-[#c88a29]" />
                      Executive Managers ({member.subordinates.length})
                    </span>
                  </div>
                  {member.subordinates.length === 0 ? (
                    <p className="text-[11px] text-[#8f8278]">
                      No Executive Managers assigned under this Team Lead.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {member.subordinates.map((sub) => (
                        <span
                          key={sub.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#e8e2d5] text-[11px] font-medium text-[#2c1b15]"
                        >
                          <span>{sub.name}</span>
                          <span className="font-mono text-[10px] text-[#8f8278]">
                            {sub.code}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!isTeamLead && Array.isArray(member.customerList) && (
                <div className="p-3.5 rounded-2xl border border-[#f0eae0] bg-[#fcfaf6] space-y-2">
                  <span className="text-[11px] font-bold text-[#2c1b15] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#c88a29]" />
                    Assigned Customers ({member.customerList.length})
                  </span>
                  {member.customerList.length === 0 ? (
                    <p className="text-[11px] text-[#8f8278]">
                      No customers assigned yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {member.customerList.map((cust) => (
                        <span
                          key={cust.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#e8e2d5] text-[11px] font-medium text-[#2c1b15]"
                        >
                          <span>{cust.name}</span>
                          {cust.phone && (
                            <span className="font-mono text-[10px] text-[#8f8278]">
                              {cust.phone}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Hierarchy Management Actions */}
              {member.id !== 'unassigned-lead' && (
                <div className="p-3.5 bg-[#fdfaf5] border border-[#f0e6d6] rounded-2xl space-y-2.5">
                  <div className="text-[11px] font-bold text-[#2c1b15] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#c88a29]" />
                    <span>Reporting Hierarchy Actions</span>
                  </div>

                  {!isTeamLead ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <CustomSelect
                          variant="surface"
                          value={selectedLeadId}
                          onChange={setSelectedLeadId}
                          ariaLabel="Choose new Team Lead"
                          options={[
                            { value: '', label: 'Choose new Team Lead...' },
                            ...availableLeads.map((lead) => ({
                              value: lead.id,
                              label: `${lead.name} (${lead.branch})`,
                            })),
                          ]}
                          className="flex-1 min-w-0 bg-white py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={!selectedLeadId}
                          onClick={() => {
                            if (onReassignExec && selectedLeadId) {
                              onReassignExec(member.id, selectedLeadId);
                              onClose();
                            }
                          }}
                          className="px-3 py-1.5 bg-[#2c1b15] disabled:opacity-40 text-white rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          Reassign
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onPromoteExec) {
                            onPromoteExec(member.id);
                            onClose();
                          }
                        }}
                        className="w-full py-2 bg-[#f4ecd8] hover:bg-[#ebdfc4] text-[#73430c] border border-[#e5d4b5] rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Promote to Team Lead (Reports to Admin)</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <CustomSelect
                        variant="surface"
                        value={selectedLeadId}
                        onChange={setSelectedLeadId}
                        ariaLabel="Nest under Team Lead"
                        options={[
                          { value: '', label: 'Nest under Team Lead...' },
                          ...availableLeads.map((lead) => ({
                            value: lead.id,
                            label: `${lead.name} (${lead.branch})`,
                          })),
                        ]}
                        className="flex-1 min-w-0 bg-white py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={!selectedLeadId}
                        onClick={() => {
                          if (onDemoteLead && selectedLeadId) {
                            onDemoteLead(member.id, selectedLeadId);
                            onClose();
                          }
                        }}
                        className="px-3 py-1.5 bg-[#2c1b15] disabled:opacity-40 text-white rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Nest as Manager
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer buttons */}
        {!isEditing && (
          <div className="px-5 py-4 border-t border-[#f2ede4] flex items-center justify-end gap-2 bg-white shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#e8e2d5] rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(ROUTES.INCENTIVE_LEDGER);
              }}
              className="px-4 py-2 bg-[#2c1b15] text-white rounded-xl text-xs font-bold hover:bg-[#432b22] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>View Ledger</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MemberDetailModal;
