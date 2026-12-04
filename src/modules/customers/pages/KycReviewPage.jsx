import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  RotateCcw,
  FileCheck2,
  CreditCard,
  Building,
  CheckCircle,
  XCircle,
  User,
  MapPin,
  Landmark,
  UserCheck,
  Camera,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import { mockKycQueueData, kycService } from '../services/kyc.service';
import { ROUTES } from '../../../utils/constants';

const SECTION_META = {
  personalDetails: { label: 'Personal Details', icon: User },
  address: { label: 'Address', icon: MapPin },
  aadhar: { label: 'Aadhaar', icon: FileCheck2 },
  pan: { label: 'PAN', icon: CreditCard },
  photo: { label: 'Photo', icon: Camera },
  bankAccount: { label: 'Bank Account', icon: Landmark },
  nominee: { label: 'Nominee', icon: UserCheck },
};

// Fields per section — matches backend kyc.model.js rejectedFields
const SECTION_FIELDS = {
  personalDetails: ['name', 'phone', 'fathersName', 'dob'],
  address: ['address', 'pinCode'],
  aadhar: ['aadhar', 'aadharDocument'],
  pan: ['pan', 'panDocument'],
  photo: [],
  bankAccount: ['bankName', 'accountNumber', 'ifscCode'],
  nominee: ['nomineeName', 'nomineeRelation'],
};

const FIELD_LABELS = {
  name: 'Name',
  phone: 'Phone',
  fathersName: "Father's Name",
  dob: 'Date of Birth',
  address: 'Address',
  pinCode: 'PIN Code',
  aadhar: 'Aadhaar Number',
  aadharDocument: 'Aadhaar Document',
  pan: 'PAN Number',
  panDocument: 'PAN Document',
  bankName: 'Bank Name',
  accountNumber: 'Account Number',
  ifscCode: 'IFSC Code',
  nomineeName: 'Nominee Name',
  nomineeRelation: 'Nominee Relation',
};

const getFieldValue = (field, customer = {}) => {
  if (field === 'dob') return customer.dob ? formatDate(customer.dob) : '—';
  if (field === 'nomineeName') return customer.nominee || '—';
  if (field === 'aadharDocument' || field === 'panDocument') {
    return customer[field] ? 'Uploaded document' : 'No file';
  }
  return customer[field] || '—';
};

const STATUS_STYLES = {
  VERIFIED: 'bg-[#e7f7ed] text-[#0f7642]',
  APPROVED: 'bg-[#e7f7ed] text-[#0f7642]',
  REJECTED: 'bg-[#fee2e2] text-[#b91c1c]',
  PENDING: 'bg-[#fef1db] text-[#b46500]',
  IN_PROGRESS: 'bg-[#fef1db] text-[#b46500]',
  UNDER_REVIEW: 'bg-[#e0f2fe] text-[#0369a1]',
};

const statusLabel = (status) => {
  if (status === 'VERIFIED' || status === 'Approved') return 'Approved';
  if (status === 'REJECTED' || status === 'Rejected') return 'Rejected';
  if (!status || status === 'PENDING' || status === 'IN_PROGRESS' || status === 'Pending') {
    return 'Pending';
  }
  return status;
};

const isImageSrc = (src) => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(src || '');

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

function DocumentThumb({ src, alt, onOpen, cover = false }) {
  if (!src) {
    return <p className="mt-3 text-[11px] text-[#8a7e75]">No file</p>;
  }

  const open = (event) => {
    event.stopPropagation();
    event.preventDefault();
    onOpen({ src, title: alt });
  };

  if (!isImageSrc(src)) {
    return (
      <button
        type="button"
        onMouseDown={(event) => event.stopPropagation()}
        onClick={open}
        className="mt-3 text-[11px] font-semibold text-[#2c1b15] underline cursor-pointer"
      >
        Open document
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      className="mt-2 block w-full max-w-xs cursor-zoom-in"
    >
      <img
        src={src}
        alt={alt}
        className={`h-40 w-full rounded-lg border border-[#e8e2d5] ${cover ? 'object-cover' : 'object-contain bg-white'}`}
      />
    </button>
  );
}

function SectionDetails({ sectionKey, customer, onPreview }) {
  switch (sectionKey) {
    case 'personalDetails':
      return (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-[#faf7f2] p-3 text-xs sm:grid-cols-4">
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">Name</span>
            <span className="font-medium text-[#2c1b15]">{customer.name || '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">Phone</span>
            <span className="font-mono font-medium text-[#2c1b15]">{customer.phone || '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">Father</span>
            <span className="font-medium text-[#2c1b15]">{customer.fathersName || '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">DOB</span>
            <span className="font-medium text-[#2c1b15]">
              {customer.dob ? formatDate(customer.dob) : '—'}
            </span>
          </div>
        </div>
      );
    case 'address':
      return (
        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[#faf7f2] p-3 text-xs leading-5 text-[#2c1b15]">
          {[customer.address, customer.pinCode].filter(Boolean).join(', ') || '—'}
        </p>
      );
    case 'aadhar':
      return (
        <div className="mt-3 rounded-xl bg-[#faf7f2] p-3">
          <p className="font-mono text-xs font-semibold text-[#2c1b15]">
            {customer.aadhar || '—'}
          </p>
          <DocumentThumb
            src={customer.aadharDocument}
            alt="Aadhaar document"
            onOpen={onPreview}
          />
        </div>
      );
    case 'pan':
      return (
        <div className="mt-3 rounded-xl bg-[#faf7f2] p-3">
          <p className="font-mono text-xs font-semibold text-[#2c1b15]">
            {customer.pan || '—'}
          </p>
          <DocumentThumb
            src={customer.panDocument}
            alt="PAN document"
            onOpen={onPreview}
          />
        </div>
      );
    case 'photo':
      return (
        <div className="mt-3 rounded-xl bg-[#faf7f2] p-3">
          <DocumentThumb
            src={customer.photo}
            alt={customer.name || 'Customer photo'}
            onOpen={onPreview}
            cover
          />
        </div>
      );
    case 'bankAccount':
      return (
        <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-[#faf7f2] p-3 text-xs text-[#2c1b15] sm:grid-cols-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">Bank</span>
            <span className="font-medium">{customer.bankName || '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">Account Number</span>
            <span className="font-mono font-medium">{customer.accountNumber || '—'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wide text-[#8a7e75]">IFSC Code</span>
            <span className="font-mono font-medium">{customer.ifscCode || '—'}</span>
          </div>
        </div>
      );
    case 'nominee':
      return (
        <p className="mt-3 rounded-xl bg-[#faf7f2] p-3 text-xs font-semibold text-[#2c1b15]">
          {customer.nominee || '—'}
          {customer.nomineeRelation ? ` (${customer.nomineeRelation})` : ''}
        </p>
      );
    default:
      return null;
  }
}

const StatusBadge = ({ status }) => (
  <span
    className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
      STATUS_STYLES[status] || 'bg-stone-100 text-stone-600'
    }`}
  >
    {statusLabel(status)}
  </span>
);

function ActionMessageModal({
  title,
  subtitle,
  placeholder,
  value,
  onChange,
  fields = [],
  checkedFields = {},
  onToggleField,
  onClose,
  onSubmit,
  submitLabel,
  isSubmitting,
  required = true,
  tone = 'reject',
}) {
  const isApprove = tone === 'approve';
  const disabled = isSubmitting || (required && !value.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl border border-[#e8e2d5] shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-5 border-b border-[#f2ede4] flex items-center justify-between bg-[#faf8f4]">
          <div>
            <h3 className="text-sm font-bold text-[#2c1b15]">{title}</h3>
            <p className="text-[11px] text-[#8f8278] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8f8278] hover:text-[#2c1b15] hover:bg-[#ede7dc] cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-xs space-y-4">
          {fields.length > 0 && (
            <div>
              <label className="text-[11px] font-bold text-[#2c1b15] block mb-2">
                Mark wrong fields ({fields.filter((f) => checkedFields[f.key]).length} selected)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {fields.map((field) => {
                  const isChecked = Boolean(checkedFields[field.key]);
                  return (
                    <label
                      key={field.key}
                      className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition-colors ${
                        isChecked
                          ? 'border-rose-300 bg-rose-50/70'
                          : 'border-[#e8e2d5] bg-[#faf8f4] hover:border-[#d6ccba]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleField?.(field.key)}
                        className="mt-0.5 h-3.5 w-3.5 rounded accent-rose-600 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block font-semibold text-[#2c1b15]">
                          {field.label}
                        </span>
                        <span className="block text-[10.5px] text-[#7a6e67] truncate">
                          {field.value}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-[#2c1b15] block mb-1">
              Message
            </label>
            <textarea
              rows={4}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className={`w-full bg-white border border-[#ded8cb] rounded-lg p-2.5 text-xs text-[#2c1b15] outline-none ${
                isApprove ? 'focus:border-emerald-500' : 'focus:border-rose-400'
              }`}
            />
          </div>
        </div>

        <div className="px-5 py-4 border-t border-[#f2ede4] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#e8e2d5] rounded-xl text-xs font-semibold text-[#61554d] hover:bg-[#faf7f2] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onSubmit}
            className={`px-5 py-2 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isApprove
                ? 'bg-emerald-700 hover:bg-emerald-800'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isSubmitting ? 'Sending…' : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const KYC_REVIEW_CUSTOMER_STORAGE_KEY = 'cbsg_kyc_review_customer_id';

export function KycReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { customerId: paramCustomerId } = useParams();
  const { record } = location.state || {};

  const resolvedFromNav = paramCustomerId || record?.customerId || null;
  const targetCustomerId =
    resolvedFromNav ||
    (!record ? sessionStorage.getItem(KYC_REVIEW_CUSTOMER_STORAGE_KEY) : null);
  const isRealRecord = Boolean(targetCustomerId);
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(isRealRecord);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionModal, setActionModal] = useState(null);
  const [modalMessage, setModalMessage] = useState('');
  const [checkedFields, setCheckedFields] = useState({});
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleReload = useCallback(async () => {
    if (!targetCustomerId) return;
    setReloading(true);
    setError('');
    try {
      const data = await kycService.getKycByCustomer(targetCustomerId);
      setKyc(data);
      toast.success('KYC details reloaded.');
    } catch (err) {
      const msg = err.message || 'Failed to load KYC';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      setReloading(false);
    }
  }, [targetCustomerId]);

  useEffect(() => {
    if (resolvedFromNav) {
      sessionStorage.setItem(KYC_REVIEW_CUSTOMER_STORAGE_KEY, resolvedFromNav);
    }
  }, [resolvedFromNav]);

  useEffect(() => {
    if (!targetCustomerId && !record) {
      navigate(ROUTES.KYC_QUEUE, { replace: true });
      return;
    }

    if (!isRealRecord) return;

    let active = true;
    kycService
      .getKycByCustomer(targetCustomerId)
      .then((data) => {
        if (active) {
          setKyc(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load KYC');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [record, targetCustomerId, isRealRecord, navigate]);

  const showToast = (msg, kind = 'success') => {
    if (kind === 'error') {
      toast.error(msg);
    } else {
      toast.success(msg);
    }
  };

  const goBack = () => navigate(ROUTES.KYC_QUEUE);

  const closeActionModal = () => {
    setActionModal(null);
    setModalMessage('');
    setCheckedFields({});
  };

  // ---------- Real API actions ----------
  const openApproveAllModal = () => {
    const anyRejected = Object.keys(SECTION_META).some(
      (key) => kyc?.[key]?.status === 'REJECTED'
    );
    if (anyRejected) return;

    setModalMessage('');
    setActionModal({ kind: 'approve-all' });
    setError('');
  };

  const openRejectAllModal = () => {
    setModalMessage('');
    setActionModal({ kind: 'reject-all' });
    setError('');
  };

  const openRejectModal = (section) => {
    const existingFlags = kyc?.[section]?.rejectedFields || {};
    const initialChecked = {};
    for (const field of SECTION_FIELDS[section] || []) {
      initialChecked[field] = Boolean(existingFlags[field]);
    }
    setModalMessage('');
    setCheckedFields(initialChecked);
    setActionModal({ kind: 'reject-section', section });
    setError('');
  };

  const toggleField = (field) => {
    setCheckedFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleApproveSectionClick = (section) => {
    const keys = Object.keys(SECTION_META);
    const otherKeys = keys.filter((key) => key !== section);
    const allOthersVerified = otherKeys.every(
      (key) => kyc?.[key]?.status === 'VERIFIED'
    );

    // Last section needed for full approval -> ask for the single approval message
    if (allOthersVerified && kyc?.status !== 'VERIFIED') {
      setModalMessage('');
      setActionModal({ kind: 'approve-section', section });
      setError('');
      return;
    }

    approveSection(section);
  };

  const approveAll = async (message = '') => {
    setIsSubmitting(true);
    try {
      const updated = await kycService.approveAllKyc(
        targetCustomerId,
        message
      );
      setKyc(updated);
      closeActionModal();
      showToast('KYC done successfully. Customer notified.');
      setTimeout(goBack, 1200);
    } catch (err) {
      showToast(err.message || 'Failed to approve KYC', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const approveSection = async (section, message = '') => {
    setIsSubmitting(true);
    try {
      const payload = message.trim() ? { message: message.trim() } : {};
      const updated = await kycService.approveSection(
        targetCustomerId,
        section,
        payload
      );
      setKyc(updated);
      closeActionModal();
      showToast(
        updated?.status === 'VERIFIED'
          ? 'KYC done successfully. Customer notified.'
          : `${SECTION_META[section].label} approved.`
      );
    } catch (err) {
      showToast(err.message || 'Failed to approve section', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const rejectOne = async (section, rawReason) => {
    const reason = rawReason.trim();
    if (!reason) {
      showToast('Rejection reason is required.', 'error');
      return;
    }

    const rejectedFields = {};
    for (const field of SECTION_FIELDS[section] || []) {
      rejectedFields[field] = Boolean(checkedFields[field]);
    }

    setIsSubmitting(true);
    try {
      const updated = await kycService.rejectSection(
        targetCustomerId,
        section,
        { rejectionReason: reason, rejectedFields }
      );
      setKyc(updated);
      closeActionModal();
      showToast(`${SECTION_META[section].label} rejected. Customer notified.`);
    } catch (err) {
      showToast(err.message || 'Failed to reject section', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const rejectEntire = async (rawReason) => {
    const reason = rawReason.trim();
    if (!reason) {
      showToast('Overall rejection reason is required.', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const updated = await kycService.rejectAll(targetCustomerId, reason);
      setKyc(updated);
      closeActionModal();
      showToast('KYC rejected. Customer notified.');
      setTimeout(goBack, 1200);
    } catch (err) {
      showToast(err.message || 'Failed to reject KYC', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------- Mock-mode actions (mutate shared mock dataset) ----------
  const updateMockRecord = (patch) => {
    const target = mockKycQueueData.find((r) => r.id === record.id);
    if (target) Object.assign(target, patch);
  };

  const handleMockApprove = () => {
    updateMockRecord({ kycStatus: 'Approved', reviewReason: '—' });
    goBack();
  };

  const handleMockReject = () => {
    updateMockRecord({
      kycStatus: 'Rejected',
      reviewReason: rejectReason || 'Documentation needs correction.',
    });
    goBack();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-24 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading KYC details…</span>
        </div>
      </DashboardLayout>
    );
  }

  const customerName = isRealRecord
    ? kyc?.customer?.name || record?.name || record?.customer || 'Customer'
    : record?.customer;
  const customerPhone = isRealRecord
    ? kyc?.customer?.phone || record?.phone || '—'
    : record?.phone;
  const customerEmail = isRealRecord ? kyc?.customer?.email : null;
  const overallStatus = isRealRecord ? kyc?.status : record?.kycStatus;
  const isFinal = ['VERIFIED', 'REJECTED', 'Approved', 'Rejected'].includes(
    overallStatus
  );

  // Section-level gating: actions stay available until every section is
  // VERIFIED — a single rejected section must not freeze the rest.
  const sectionKeys = isRealRecord && kyc ? Object.keys(SECTION_META) : [];
  const allVerified =
    sectionKeys.length > 0 &&
    sectionKeys.every((key) => kyc[key]?.status === 'VERIFIED');
  const allRejected =
    sectionKeys.length > 0 &&
    sectionKeys.every((key) => kyc[key]?.status === 'REJECTED');

  // Button rules:
  // - any VERIFIED section  -> hide "Reject Entire KYC"
  // - any REJECTED section  -> disable "Approve All Sections"
  // - all verified/rejected -> everything hidden (above)
  const verifiedCount = sectionKeys.filter(
    (key) => kyc?.[key]?.status === 'VERIFIED'
  ).length;
  const rejectedCount = sectionKeys.filter(
    (key) => kyc?.[key]?.status === 'REJECTED'
  ).length;
  const hasVerified = verifiedCount > 0;
  const hasRejected = rejectedCount > 0;

  const pendingCount = sectionKeys.length - verifiedCount - rejectedCount;

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Customers', 'KYC Review']}
        title="KYC Review"
        subtitle={`${customerName} · ${customerPhone}${customerEmail ? ` · ${customerEmail}` : ''}`}
        actions={
          <>
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-medium transition-colors backdrop-blur-sm cursor-pointer select-none"
              aria-label="Back to KYC queue"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            {isRealRecord && (
              <button
                type="button"
                onClick={handleReload}
                disabled={reloading || loading || isSubmitting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium transition-colors backdrop-blur-sm cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Reload KYC details"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${reloading ? 'animate-spin' : ''}`} />
                <span>{reloading ? 'Reloading…' : 'Reload'}</span>
              </button>
            )}
            {isRealRecord && kyc && !allVerified && (
              <button
                type="button"
                disabled={isSubmitting || hasRejected}
                title={hasRejected ? 'Resolve rejected sections first' : undefined}
                onClick={openApproveAllModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                {isSubmitting ? 'Processing…' : 'Approve All Sections'}
              </button>
            )}
            {isRealRecord && kyc && !allVerified && !allRejected && !hasVerified && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={openRejectAllModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject All Sections
              </button>
            )}
          </>
        }
        className="mb-4"
      />
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <div className="flex items-center gap-3 shrink-0">
            {isRealRecord && (
              <button
                type="button"
                className="underline font-semibold cursor-pointer"
                onClick={handleReload}
              >
                Reload
              </button>
            )}
            <button
              type="button"
              className="underline cursor-pointer"
              onClick={() => setError('')}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div>
      {/* ===== Real API mode: one-by-one section review ===== */}
      {isRealRecord && kyc && (
        <div className="space-y-4 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#2c1b15]">KYC sections</h3>
              <p className="mt-0.5 text-[11px] text-[#7a6e67]">
                Review each section one by one and approve or reject directly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#fef1db] px-2.5 py-0.5 text-[11px] font-semibold text-[#b46500]">
                Pending: {pendingCount}
              </span>
              <span className="rounded-full bg-[#e7f7ed] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f7642]">
                Approved: {verifiedCount}
              </span>
              <span className="rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-[11px] font-semibold text-[#b91c1c]">
                Rejected: {rejectedCount}
              </span>
              <StatusBadge status={overallStatus} />
            </div>
          </div>

          {kyc.approvalMessage && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              <span className="font-semibold">Approval message: </span>
              {kyc.approvalMessage}
            </p>
          )}
          {kyc.rejectionReason && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <span className="font-semibold">Rejection message: </span>
              {kyc.rejectionReason}
            </p>
          )}

          <div className="space-y-4">
            {Object.entries(SECTION_META).map(([key, meta], index) => {
              const section = kyc[key] || {};
              const Icon = meta.icon;
              const customer = kyc.customer || {};
              const showApprove = section.status !== 'VERIFIED';

              return (
                <div
                  key={key}
                  className="rounded-2xl border border-[#e8e2d5] bg-white p-4 shadow-[0_8px_20px_rgba(44,27,21,0.04)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f6f1e6] text-[#c88a29]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[#8a7e75]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-bold text-[#2c1b15]">
                          {meta.label}
                        </span>
                        <StatusBadge status={section.status} />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {showApprove && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => handleApproveSectionClick(key)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => openRejectModal(key)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>

                  {section.rejectionReason && (
                    <div className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 space-y-1">
                      <p>
                        <span className="font-semibold">Rejection reason: </span>
                        {section.rejectionReason}
                      </p>
                      {section.rejectedFields &&
                        Object.entries(section.rejectedFields).some(([, flagged]) => flagged) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <span className="text-[10.5px] font-semibold">Wrong fields:</span>
                            {Object.entries(section.rejectedFields)
                              .filter(([, flagged]) => flagged)
                              .map(([field]) => (
                                <span
                                  key={field}
                                  className="rounded-full border border-rose-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-rose-700"
                                >
                                  {FIELD_LABELS[field] || field}
                                </span>
                              ))}
                          </div>
                        )}
                    </div>
                  )}

                  <SectionDetails
                    sectionKey={key}
                    customer={customer}
                    onPreview={setPreview}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!isRealRecord && (
        <div className="mb-4 flex items-center justify-end">
          <StatusBadge status={record.kycStatus} />
        </div>
      )}

      {/* ===== Mock mode / document details ===== */}
      {!isRealRecord && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs">
              <span className="text-[10px] text-[#8a7e75] uppercase font-semibold block mb-1">
                PAN Number
              </span>
              <span className="font-mono font-bold text-[#2c1b15]">
                {record.panNumber}
              </span>
            </div>
            <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs">
              <span className="text-[10px] text-[#8a7e75] uppercase font-semibold block mb-1">
                Aadhaar
              </span>
              <span className="font-mono font-bold text-[#2c1b15]">
                {record.aadhaarNumber}
              </span>
            </div>
            <div className="bg-white rounded-2xl border border-[#e8e2d5] p-4 shadow-2xs">
              <span className="text-[10px] text-[#8a7e75] uppercase font-semibold block mb-1">
                Bank Account
              </span>
              <span className="font-semibold text-[#2c1b15]">
                {record.bankAccount}
              </span>
            </div>
          </div>

          {/* Verification trail */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs p-5 mb-5 space-y-2.5">
            <h4 className="font-bold text-[#2c1b15] text-xs uppercase tracking-wider text-[10px]">
              Document Verification Trail
            </h4>
            {[
              {
                icon: FileCheck2,
                title: 'Aadhaar Offline XML / e-KYC',
                sub: record.aadhaarNumber,
                badge: 'UIDAI Verified',
                badgeStyle: 'text-emerald-800 bg-emerald-100',
              },
              {
                icon: CreditCard,
                title: 'Income Tax PAN Verification',
                sub: record.panNumber,
                badge: 'NSDL Active',
                badgeStyle: 'text-emerald-800 bg-emerald-100',
              },
              {
                icon: Building,
                title: 'Bank Account Penny Drop Check',
                sub: record.bankAccount,
                badge:
                  record.kycStatus === 'Rejected'
                    ? 'Name Mismatch'
                    : record.kycStatus === 'Approved'
                    ? 'Penny Drop Verified'
                    : 'Audit Pending',
                badgeStyle:
                  record.kycStatus === 'Rejected'
                    ? 'text-rose-800 bg-rose-100'
                    : record.kycStatus === 'Approved'
                    ? 'text-emerald-800 bg-emerald-100'
                    : 'text-amber-800 bg-amber-100',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-3 bg-[#f8f5ee] rounded-xl border border-[#e8e2d5] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-[#c88a29]" />
                  <div>
                    <span className="font-bold text-[#2c1b15] block">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-[#7a6e67] font-mono">
                      {item.sub}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${item.badgeStyle}`}
                >
                  {item.badge}
                </span>
              </div>
            ))}
          </div>

          {record.reviewReason && record.reviewReason !== '—' && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 text-xs mb-5">
              <span className="font-bold block mb-0.5">
                Audit Exception Reason:
              </span>
              <span>{record.reviewReason}</span>
            </div>
          )}
        </>
      )}

      {!isRealRecord && !isFinal && (
        <div className="flex items-center justify-end gap-3 pb-4">
          <button
            type="button"
            onClick={handleMockApprove}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shadow-2xs"
          >
            <CheckCircle className="w-4 h-4" />
            Approve KYC
          </button>
        </div>
      )}

      {/* Mock reject form */}
      {!isRealRecord && !isFinal && (
        <div className="pb-6">
          {!showRejectForm ? (
            <button
              type="button"
              onClick={() => setShowRejectForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject KYC
            </button>
          ) : (
            <div className="p-4 bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs space-y-2 max-w-xl">
              <label className="text-[11px] font-bold text-[#2c1b15] block">
                Specify Rejection Reason (Notified to Customer)
              </label>
              <textarea
                rows={2}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Identity: Name mismatch between Aadhaar and PAN…"
                className="w-full bg-white border border-[#ded8cb] rounded-lg p-2 text-xs text-[#2c1b15] outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRejectForm(false)}
                  className="px-3 py-1.5 text-xs text-[#7a6e67] hover:text-[#2c1b15]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleMockReject}
                  className="px-4 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      </div>

      {/* ===== Approve / Reject Message Modal ===== */}
      {actionModal && isRealRecord && (
        <ActionMessageModal
          title={
            actionModal.kind === 'approve-all'
              ? 'Approve All KYC Sections'
              : actionModal.kind === 'approve-section'
              ? `Approve ${SECTION_META[actionModal.section]?.label}`
              : actionModal.kind === 'reject-all'
              ? 'Reject All KYC Sections'
              : `Reject ${SECTION_META[actionModal.section]?.label}`
          }
          subtitle={
            actionModal.kind === 'approve-all' || actionModal.kind === 'approve-section'
              ? 'Send one approval message to the customer.'
              : 'Send one rejection message to the customer.'
          }
          placeholder={
            actionModal.kind === 'approve-all' || actionModal.kind === 'approve-section'
              ? 'Write an approval message (optional — default message used if blank)…'
              : 'Write the rejection reason for the customer…'
          }
          value={modalMessage}
          onChange={setModalMessage}
          fields={
            actionModal.kind === 'reject-section'
              ? (SECTION_FIELDS[actionModal.section] || []).map((field) => ({
                  key: field,
                  label: FIELD_LABELS[field] || field,
                  value: getFieldValue(field, kyc.customer),
                }))
              : []
          }
          checkedFields={checkedFields}
          onToggleField={toggleField}
          onClose={closeActionModal}
          onSubmit={() => {
            if (actionModal.kind === 'approve-all') approveAll(modalMessage);
            else if (actionModal.kind === 'approve-section') {
              approveSection(actionModal.section, modalMessage);
            } else if (actionModal.kind === 'reject-all') {
              rejectEntire(modalMessage);
            } else if (actionModal.kind === 'reject-section') {
              rejectOne(actionModal.section, modalMessage);
            }
          }}
          submitLabel={
            actionModal.kind === 'approve-all' || actionModal.kind === 'approve-section'
              ? 'Approve & Send'
              : 'Reject & Send'
          }
          isSubmitting={isSubmitting}
          required={
            actionModal.kind === 'reject-all' ||
            actionModal.kind === 'reject-section'
          }
          tone={
            actionModal.kind === 'approve-all' || actionModal.kind === 'approve-section'
              ? 'approve'
              : 'reject'
          }
        />
      )}

      {preview && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/80 p-6"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute right-5 top-5 text-sm font-semibold text-white"
          >
            Close
          </button>
          {isImageSrc(preview.src) ? (
            <img
              src={preview.src}
              alt={preview.title}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          ) : (
            <iframe
              title={preview.title}
              src={preview.src}
              className="h-[85vh] w-[min(900px,90vw)] rounded-xl bg-white"
              onClick={(event) => event.stopPropagation()}
            />
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default KycReviewPage;
