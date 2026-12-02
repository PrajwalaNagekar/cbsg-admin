import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  KeyRound,
  Loader2,
  Pencil,
  Phone,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { deleteAccountService } from '../services/deleteAccount.service';
import { formatCurrency } from '../../../utils/helpers';

const PHONE_REGEX = /^[6-9]\d{9}$/;
const OTP_REGEX = /^\d{6}$/;

const KYC_BADGE = {
  VERIFIED: 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]',
  REJECTED: 'bg-[#fee2e2] text-[#b91c1c] border-red-200',
  PENDING: 'bg-[#fef1db] text-[#b46500] border-[#fbd398]',
};

const STEPS = [
  { key: 'phone', label: 'Phone' },
  { key: 'otp', label: 'OTP' },
  { key: 'details', label: 'Delete' },
];

const maskLast4 = (value) => {
  if (!value) return '—';
  const str = String(value).trim();
  if (str.length <= 4) return str;
  return `${'•'.repeat(Math.max(4, str.length - 4))}${str.slice(-4)}`;
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
};

export function DeleteAccountForm() {
  const [step, setStep] = useState('phone'); // 'phone' | 'otp' | 'details' | 'deleted'
  const [phone, setPhone] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpId, setOtpId] = useState('');
  const [customerSession, setCustomerSession] = useState(null);
  const [deletionResult, setDeletionResult] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const otpRefs = useRef([]);
  const otp = otpDigits.join('');

  const resetAll = () => {
    setStep('phone');
    setPhone('');
    setOtpDigits(['', '', '', '', '', '']);
    setOtpId('');
    setCustomerSession(null);
    setDeletionResult(null);
    setConfirmed(false);
    setError('');
    setInfo('');
  };

  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < 6 && index + i < 6; i += 1) {
        next[index + i] = cleaned[i];
      }
      setOtpDigits(next);
      const focusIdx = Math.min(index + cleaned.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError('');
    setInfo('');

    const cleanedPhone = phone.trim();
    if (!PHONE_REGEX.test(cleanedPhone)) {
      setError('Enter a valid 10-digit customer mobile number starting with 6–9.');
      return;
    }

    try {
      setLoading(true);
      const res = await deleteAccountService.sendCustomerOtp(cleanedPhone);
      setOtpId(res?.id || '');
      setOtpDigits(['', '', '', '', '', '']);
      setStep('otp');
      setInfo(`6-digit OTP sent to +91 ${cleanedPhone}.`);
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!OTP_REGEX.test(otp)) {
      setError('Enter the complete 6-digit OTP.');
      return;
    }

    try {
      setLoading(true);
      const details = await deleteAccountService.verifyCustomerOtpAndFetchDetails({
        phone: phone.trim(),
        otp,
        id: otpId,
      });
      setCustomerSession(details);
      setConfirmed(false);
      setStep('details');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!customerSession?.accessToken || !confirmed) return;
    setError('');

    try {
      setLoading(true);
      const result = await deleteAccountService.deleteCustomerAccount(
        customerSession.accessToken
      );
      setDeletionResult(result);
      setStep('deleted');
    } catch (err) {
      setError(err.message || 'Failed to delete account.');
    } finally {
      setLoading(false);
    }
  };

  const profile = customerSession?.profile || {};
  const savings = customerSession?.savings || {};
  const kycStatus = customerSession?.kycStatus || 'PENDING';
  const currentStepIdx =
    step === 'phone' ? 0 : step === 'otp' ? 1 : step === 'details' ? 2 : 3;
  const phoneReady = PHONE_REGEX.test(phone.trim());

  return (
    <div className="bg-white rounded-3xl border border-[#e6dfd1] shadow-[0_24px_60px_-24px_rgba(44,27,21,0.18)] overflow-hidden">
      {/* Compact Espresso Header with Inline Stepper */}
      <div className="relative bg-linear-to-br from-[#2c1b15] via-[#3a241c] to-[#492e23] px-5 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#f7c873] shrink-0">
            <Trash2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white leading-tight">
              Delete Customer Account
            </h1>
            <p className="text-[11px] text-[#dfd2c5]">
              CBSG Finance Limited · Verify via OTP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {STEPS.map((item, idx) => {
            const done = idx < currentStepIdx;
            const active = idx === currentStepIdx;
            return (
              <div
                key={item.key}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold border ${
                  done
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                    : active
                      ? 'bg-[#c88a29]/30 text-[#fde4b4] border-[#f5bc5b]/45'
                      : 'bg-white/5 text-[#a9988c] border-white/10'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : active
                        ? 'bg-[#e5a84b] text-[#2c1b15]'
                        : 'bg-white/10 text-[#bfaea1]'
                  }`}
                >
                  {done ? <Check className="w-2.5 h-2.5" /> : idx + 1}
                </span>
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Card Body */}
      <div className="p-5 sm:p-6 space-y-4">
        {error && (
          <div className="rounded-xl bg-[#fee2e2] border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-[#991b1b] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && !error && step !== 'deleted' && (
          <div className="rounded-xl bg-[#e7f7ed] border border-[#bfe6cd] px-3.5 py-2.5 text-xs font-medium text-[#0f7642] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        {/* STEP 1: PHONE INPUT */}
        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="delete-customer-phone"
                  className="text-xs font-bold text-[#2c1b15] uppercase tracking-wider"
                >
                  Customer Mobile Number
                </label>
                <span
                  className={`text-[11px] font-mono font-semibold ${
                    phoneReady ? 'text-[#0f7642]' : 'text-[#8a7e75]'
                  }`}
                >
                  {phone.length}/10 digits
                </span>
              </div>

              <div className="flex items-center rounded-2xl border border-[#dcd4c6] bg-[#fcfaf5] focus-within:bg-white focus-within:border-[#c88a29] focus-within:ring-4 focus-within:ring-[#c88a29]/12 transition-all overflow-hidden">
                <span className="px-3.5 py-3 text-xs font-bold text-[#5a4e42] bg-[#f4efe4] border-r border-[#e2dacb] inline-flex items-center gap-1.5 select-none">
                  <Phone className="w-3.5 h-3.5 text-[#9e6212]" />
                  +91
                </span>
                <input
                  id="delete-customer-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ''));
                    if (error) setError('');
                  }}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full px-3.5 py-3 text-sm font-semibold tracking-wide text-[#2c1b15] bg-transparent outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-[#a4988d]"
                  required
                />
                {phoneReady && (
                  <span className="pr-3.5 text-[#0f7642]">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2c1b15] hover:bg-[#1a0f0b] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4 text-[#f5bc5b]" />
              )}
              <span>{loading ? 'Sending OTP...' : 'Send Verification OTP'}</span>
            </button>
          </form>
        )}

        {/* STEP 2: 6-DIGIT OTP INPUT */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f0] border border-[#e8e2d5] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs">
                <KeyRound className="w-4 h-4 text-[#9e6212]" />
                <span className="text-[#7a6e67]">OTP sent to</span>
                <strong className="text-[#2c1b15] font-mono">+91 {phone}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtpDigits(['', '', '', '', '', '']);
                  setError('');
                  setInfo('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9e6212] hover:underline cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Change</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2c1b15] uppercase tracking-wider mb-2">
                Enter 6-Digit OTP
              </label>
              <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    aria-label={`OTP digit ${idx + 1}`}
                    className="h-11 sm:h-12 w-full text-center text-base font-extrabold font-mono text-[#2c1b15] rounded-xl border border-[#dcd4c6] bg-[#fcfaf5] focus:bg-white focus:border-[#c88a29] focus:ring-4 focus:ring-[#c88a29]/15 outline-none transition-all"
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2c1b15] hover:bg-[#1a0f0b] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserCheck className="w-4 h-4 text-[#f5bc5b]" />
                )}
                <span>{loading ? 'Verifying...' : 'Verify OTP & View Details'}</span>
              </button>

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#ded8cb] text-xs font-semibold text-[#2c1b15] hover:bg-[#faf7f0] transition-colors cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#7a6e67]" />
                <span>Resend OTP</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: COMPACT 100VH CUSTOMER DETAILS + DIRECT DELETE */}
        {step === 'details' && (
          <div className="space-y-3">
            {/* Customer Header */}
            <div className="rounded-2xl border border-[#e6dfd1] bg-[#faf7f0]/80 p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#ebe4d7]">
                <div className="flex items-center gap-3">
                  {profile.photo ? (
                    <img
                      src={profile.photo}
                      alt={profile.name}
                      className="w-10 h-10 rounded-xl object-cover border border-[#ded8cb]"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-[#2c1b15] to-[#4b3025] text-[#f5bc5b] text-sm font-extrabold flex items-center justify-center shrink-0">
                      {(profile.name || 'C').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-bold text-[#2c1b15]">
                        {profile.name || 'Customer'}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0f7642] bg-[#e7f7ed] border border-[#bfe6cd] px-1.5 py-0.5 rounded-full">
                        <UserCheck className="w-2.5 h-2.5" />
                        Verified
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6f6355] font-mono">
                      +91 {profile.phone || phone}
                      {profile.email ? ` · ${profile.email}` : ''}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                    KYC_BADGE[kycStatus] || KYC_BADGE.PENDING
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  KYC: {kycStatus}
                </span>
              </div>

              {/* 3 Stat Tiles */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-white rounded-xl px-3 py-2 border border-[#ebe4d7] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#fef1db] text-[#9e6212] flex items-center justify-center shrink-0">
                    <Wallet className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[9.5px] uppercase tracking-wider text-[#8a7e75] font-bold">
                      Total Savings
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#2c1b15] truncate block">
                      {formatCurrency(savings.totalSaving)}
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-xl px-3 py-2 border border-[#ebe4d7] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#e7f7ed] text-[#0f7642] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[9.5px] uppercase tracking-wider text-[#8a7e75] font-bold">
                      Monthly
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#2c1b15] truncate block">
                      {formatCurrency(savings.monthlySaving)}
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-xl px-3 py-2 border border-[#ebe4d7] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#f3efe6] text-[#5a4e42] flex items-center justify-center shrink-0">
                    <Calendar className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[9.5px] uppercase tracking-wider text-[#8a7e75] font-bold">
                      Joined
                    </span>
                    <span className="text-xs font-bold text-[#2c1b15] truncate block">
                      {formatDate(profile.joiningDate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px]">
                {[
                  { label: "Father's Name", value: profile.fathersName || '—' },
                  {
                    label: 'Nominee',
                    value: profile.nominee
                      ? `${profile.nominee}${profile.nomineeRelation ? ` (${profile.nomineeRelation})` : ''}`
                      : '—',
                  },
                  { label: 'DOB', value: formatDate(profile.dob) },
                  { label: 'Aadhaar', value: maskLast4(profile.aadhar), mono: true },
                  { label: 'PAN', value: maskLast4(profile.pan), mono: true },
                  {
                    label: 'Bank Account',
                    value: profile.bankName
                      ? `${profile.bankName} · ${maskLast4(profile.accountNumber)}`
                      : '—',
                  },
                ].map((field) => (
                  <div
                    key={field.label}
                    className="bg-white/95 rounded-xl px-3 py-2 border border-[#ebe4d7]"
                  >
                    <span className="block text-[9.5px] uppercase tracking-wider text-[#8a7e75] font-semibold">
                      {field.label}
                    </span>
                    <span
                      className={`mt-0.5 block font-semibold text-[#2c1b15] truncate ${
                        field.mono ? 'font-mono' : ''
                      }`}
                    >
                      {field.value}
                    </span>
                  </div>
                ))}
                <div className="col-span-2 sm:col-span-3 bg-white/95 rounded-xl px-3 py-2 border border-[#ebe4d7]">
                  <span className="block text-[9.5px] uppercase tracking-wider text-[#8a7e75] font-semibold">
                    Address
                  </span>
                  <span className="mt-0.5 block font-semibold text-[#2c1b15] truncate">
                    {profile.address
                      ? `${profile.address}${profile.pinCode ? ` - ${profile.pinCode}` : ''}`
                      : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Danger Box */}
            <div className="rounded-xl bg-[#fff5f5] border border-red-200 px-3.5 py-2.5 space-y-2">
              <div className="flex items-start gap-2 text-[11px] text-[#991b1b] leading-snug">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#b91c1c]" />
                <span>
                  <strong>Deletion request:</strong> Your account will be scheduled for deletion and automatically deactivated after 48 hours.
                </span>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#2c1b15] bg-white rounded-lg px-3 py-2 border border-red-200/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="accent-[#b91c1c] rounded cursor-pointer"
                />
                <span>
                  Confirm account deletion for{' '}
                  <strong>{profile.name || `+91 ${phone}`}</strong>
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={!confirmed || loading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{loading ? 'Submitting...' : 'Delete Account'}</span>
              </button>

              <button
                type="button"
                onClick={resetAll}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl border border-[#ded8cb] text-xs font-semibold text-[#2c1b15] hover:bg-[#faf7f0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: SCHEDULED DELETION CONFIRMATION */}
        {step === 'deleted' && (
          <div className="rounded-2xl bg-[#e7f7ed] border border-[#bfe6cd] p-5 text-center space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-[#0f7642] text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-[#0f7642]">
              {deletionResult?.message || 'Your account will be deleted in 48 hours'}
            </h2>
            <p className="text-xs text-[#14532d] max-w-md mx-auto leading-relaxed">
              The deletion request for <strong>{profile.name || `+91 ${phone}`}</strong> (+91{' '}
              {profile.phone || phone}) has been submitted. Your account will be deleted in 48 hours
              {deletionResult?.deactivateAt
                ? ` (scheduled for ${new Date(deletionResult.deactivateAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: 'Asia/Kolkata',
                  })})`
                : ''}.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center px-5 py-2 rounded-xl bg-[#0f7642] hover:bg-[#0b5c33] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeleteAccountForm;
