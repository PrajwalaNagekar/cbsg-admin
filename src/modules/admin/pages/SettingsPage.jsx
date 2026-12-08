import React, { useEffect, useRef, useState } from 'react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import CustomSelect from '../../../components/common/CustomSelect';
import { Check, Landmark, X } from 'lucide-react';
import { settingsService } from '../services/settings.service';
import { notify } from '../../../utils/notify';

export function SettingsPage() {
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [incentiveSaved, setIncentiveSaved] = useState(false);
  const [withdrawalSaved, setWithdrawalSaved] = useState(false);
  const [withdrawalLoading, setWithdrawalLoading] = useState(true);
  const [withdrawalSaving, setWithdrawalSaving] = useState(false);
  const [pwdResetSuccess, setPwdResetSuccess] = useState(false);

  // Company details
  const [companyData, setCompanyData] = useState({
    legalName: 'CBSG Finance Limited',
    rbiCorNo: 'N-13.02481',
    gstin: '27AAKCC4821M1Z5',
    supportNumber: '1800-200-2724',
    financialYear: '2026-27',
  });

  // Security & Operations
  const [securityData, setSecurityData] = useState({
    userTarget: 'Super Admin',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Incentive Settings
  const [emRate, setEmRate] = useState(10);
  const [tlRate, setTlRate] = useState(5);
  const [showIncentiveRule, setShowIncentiveRule] = useState(false);
  const rulePopoverRef = useRef(null);

  // Withdrawal thresholds
  const [withdrawalData, setWithdrawalData] = useState({
    teamLeadMinWithdrawal: 1000,
    managerMinWithdrawal: 1000,
    maxWithdrawalAmount: 0,
  });

  useEffect(() => {
    if (!showIncentiveRule) return;
    const handleOutsideClick = (event) => {
      if (rulePopoverRef.current && !rulePopoverRef.current.contains(event.target)) {
        setShowIncentiveRule(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showIncentiveRule]);

  useEffect(() => {
    const controller = new AbortController();
    settingsService
      .getSettings(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setWithdrawalData({
          teamLeadMinWithdrawal: Number(data.teamLeadMinWithdrawal ?? 1000),
          managerMinWithdrawal: Number(data.managerMinWithdrawal ?? 1000),
          maxWithdrawalAmount: Number(data.maxWithdrawalAmount ?? 0),
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          notify.error(err.message || 'Failed to load withdrawal settings.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setWithdrawalLoading(false);
      });
    return () => controller.abort();
  }, []);

  const exampleEmAmount = (100 * Number(emRate || 0)) / 100;
  const exampleTlAmount = (100 * Number(tlRate || 0)) / 100;
  const formatExampleInr = (val) =>
    `₹${Number.isInteger(val) ? val : val.toFixed(2)}`;

  const handleGlobalSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handlePasswordReset = (e) => {
    e.preventDefault();
    if (!securityData.newPassword) return;
    setPwdResetSuccess(true);
    setSecurityData((prev) => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }));
    setTimeout(() => setPwdResetSuccess(false), 2500);
  };

  const handleSaveIncentives = () => {
    setIncentiveSaved(true);
    setTimeout(() => setIncentiveSaved(false), 2500);
  };

  const handleSaveWithdrawal = async () => {
    try {
      setWithdrawalSaving(true);
      const updated = await settingsService.updateSettings({
        teamLeadMinWithdrawal: Number(withdrawalData.teamLeadMinWithdrawal) || 0,
        managerMinWithdrawal: Number(withdrawalData.managerMinWithdrawal) || 0,
        maxWithdrawalAmount: Number(withdrawalData.maxWithdrawalAmount) || 0,
      });
      setWithdrawalData({
        teamLeadMinWithdrawal: Number(updated.teamLeadMinWithdrawal ?? 1000),
        managerMinWithdrawal: Number(updated.managerMinWithdrawal ?? 1000),
        maxWithdrawalAmount: Number(updated.maxWithdrawalAmount ?? 0),
      });
      setWithdrawalSaved(true);
      notify.success('Withdrawal settings saved.');
      setTimeout(() => setWithdrawalSaved(false), 2500);
    } catch (err) {
      notify.error(err.message || 'Failed to save withdrawal settings.');
    } finally {
      setWithdrawalSaving(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Settings">
      <PageHeader
        crumbs={['Home', 'Account', 'Settings']}
        title="Settings"
        className="mb-5"
      />
      <div className="space-y-5 pb-8">
        {/* Save controls */}
        <div className="flex items-center justify-end">
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="text-xs text-[#0d7a3e] font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Settings saved
              </span>
            )}
            <button
              type="button"
              onClick={handleGlobalSave}
              className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>

        {/* 2-Column Grid: Company Details + Security & Operations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Company */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-xs space-y-4 text-xs">
            <h2 className="text-sm font-bold text-[#2c1b15]">Company</h2>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  Legal name
                </label>
                <input
                  type="text"
                  value={companyData.legalName}
                  onChange={(e) =>
                    setCompanyData({ ...companyData, legalName: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                    RBI CoR No.
                  </label>
                  <input
                    type="text"
                    value={companyData.rbiCorNo}
                    onChange={(e) =>
                      setCompanyData({ ...companyData, rbiCorNo: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    value={companyData.gstin}
                    onChange={(e) =>
                      setCompanyData({ ...companyData, gstin: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                    Support number
                  </label>
                  <input
                    type="text"
                    value={companyData.supportNumber}
                    onChange={(e) =>
                      setCompanyData({ ...companyData, supportNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                    Financial year
                  </label>
                  <input
                    type="text"
                    value={companyData.financialYear}
                    onChange={(e) =>
                      setCompanyData({ ...companyData, financialYear: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Security & Operations */}
          <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-xs space-y-4 text-xs">
            <h2 className="text-sm font-bold text-[#2c1b15]">Security & operations</h2>

            <form onSubmit={handlePasswordReset} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  Password reset for
                </label>
                <CustomSelect
                  variant="surface"
                  value={securityData.userTarget}
                  onChange={(val) =>
                    setSecurityData({ ...securityData, userTarget: val })
                  }
                  ariaLabel="Password reset for"
                  options={[
                    { value: 'Super Admin', label: 'Super Admin' },
                    { value: 'Sanjay Kulkarni', label: 'Sanjay Kulkarni (Sub-admin)' },
                    { value: 'Anil Mehta', label: 'Anil Mehta (Branch Manager)' },
                    { value: 'Nisha Agarwal', label: 'Nisha Agarwal (Finance)' },
                  ]}
                  className="w-full bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  Current password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={securityData.currentPassword}
                  onChange={(e) =>
                    setSecurityData({ ...securityData, currentPassword: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  New password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={securityData.newPassword}
                  onChange={(e) =>
                    setSecurityData({ ...securityData, newPassword: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={securityData.confirmPassword}
                  onChange={(e) =>
                    setSecurityData({ ...securityData, confirmPassword: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
                />
              </div>

              <div className="pt-1 flex items-center justify-between">
                <button
                  type="submit"
                  className="px-4 py-2 bg-white border border-[#e8e2d5] hover:bg-[#faf7f2] text-[#2c1b15] rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Password reset
                </button>
                {pwdResetSuccess && (
                  <span className="text-xs text-[#0d7a3e] font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Password reset initiated
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Card 3: Incentive Settings (Full Width) */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#2c1b15]">Incentive settings</h2>

            <div ref={rulePopoverRef} className="relative">
              <button
                type="button"
                onClick={() => setShowIncentiveRule((prev) => !prev)}
                aria-label="Incentive rules and example"
                aria-expanded={showIncentiveRule}
                title="View incentive calculation rule & example"
                className={`w-6 h-6 rounded-full border text-xs font-extrabold flex items-center justify-center transition-colors cursor-pointer ${
                  showIncentiveRule
                    ? 'bg-[#2c1b15] text-white border-[#2c1b15]'
                    : 'bg-[#faf6ee] hover:bg-[#f3e7cf] text-[#9e6212] border-[#e0cba4]'
                }`}
              >
                !
              </button>

              {showIncentiveRule && (
                <div className="absolute right-0 bottom-8 z-30 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#e0cba4] bg-[#fdfaf4] p-4 shadow-xl text-[11px] text-[#443831] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#efe4cf] pb-2">
                    <span className="text-xs font-bold text-[#2c1b15]">
                      Incentive Rules &amp; ₹100 Example
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowIncentiveRule(false)}
                      aria-label="Close rule info"
                      className="text-[#8f8278] hover:text-[#2c1b15] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="rounded-xl bg-white border border-[#efe4cf] p-3 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9e6212]">
                      Example on ₹100 Customer Investment
                    </p>

                    <div className="space-y-1">
                      <p className="text-[10.5px] font-semibold text-[#2c1b15]">
                        1. Under Executive Manager
                      </p>
                      <div className="flex items-center justify-between pl-2.5 text-[#61554d]">
                        <span>Executive Manager ({emRate || 0}%)</span>
                        <span className="font-bold text-[#2c1b15]">
                          {formatExampleInr(exampleEmAmount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pl-2.5 text-[#61554d]">
                        <span>Team Lead above ({tlRate || 0}%)</span>
                        <span className="font-bold text-[#2c1b15]">
                          {formatExampleInr(exampleTlAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[#f3ede1] pt-1.5 space-y-1">
                      <p className="text-[10.5px] font-semibold text-[#2c1b15]">
                        2. Directly Under Team Lead (No Manager)
                      </p>
                      <div className="flex items-center justify-between pl-2.5 text-[#61554d]">
                        <span>Team Lead ({emRate || 0}%)</span>
                        <span className="font-bold text-[#2c1b15]">
                          {formatExampleInr(exampleEmAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-1 text-[10.5px] text-[#61554d] leading-relaxed list-disc pl-4">
                    <li>
                      Each incentive is calculated directly on the customer&apos;s investment, not on the other incentive.
                    </li>
                    <li>
                      Saved rates apply only to new successful investments; past earnings remain unchanged.
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Executive Manager (EM) %
              </label>
              <input
                type="number"
                value={emRate}
                onChange={(e) => setEmRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Team Lead (TL) %
              </label>
              <input
                type="number"
                value={tlRate}
                onChange={(e) => setTlRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29]"
              />
            </div>
          </div>

          {/* Save Incentives Action Button */}
          <div className="flex items-center justify-end gap-3 pt-1">
            {incentiveSaved && (
              <span className="text-xs text-[#0d7a3e] font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Incentives saved successfully
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveIncentives}
              className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Save incentives
            </button>
          </div>
        </div>

        {/* Card 4: Withdrawal settings */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-xs space-y-4 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#2c1b15] flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#c88a29]" />
                Withdrawal settings
              </h2>
              <p className="mt-1 text-[11px] text-[#8f8278]">
                Minimum amount required before Team Lead / Manager can request a
                withdrawal. Set max to 0 for no upper limit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Team Lead minimum (₹)
              </label>
              <input
                type="number"
                min={0}
                disabled={withdrawalLoading || withdrawalSaving}
                value={withdrawalData.teamLeadMinWithdrawal}
                onChange={(e) =>
                  setWithdrawalData({
                    ...withdrawalData,
                    teamLeadMinWithdrawal: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29] disabled:opacity-60"
              />
              <p className="mt-1 text-[10px] text-[#a2958b]">
                Applies to /agent/team-lead/withdrawal
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Manager minimum (₹)
              </label>
              <input
                type="number"
                min={0}
                disabled={withdrawalLoading || withdrawalSaving}
                value={withdrawalData.managerMinWithdrawal}
                onChange={(e) =>
                  setWithdrawalData({
                    ...withdrawalData,
                    managerMinWithdrawal: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29] disabled:opacity-60"
              />
              <p className="mt-1 text-[10px] text-[#a2958b]">
                Applies to /agent/manager/withdrawal
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#61554d] mb-1">
                Maximum per request (₹)
              </label>
              <input
                type="number"
                min={0}
                disabled={withdrawalLoading || withdrawalSaving}
                value={withdrawalData.maxWithdrawalAmount}
                onChange={(e) =>
                  setWithdrawalData({
                    ...withdrawalData,
                    maxWithdrawalAmount: e.target.value,
                  })
                }
                className="w-full px-3 py-2 bg-white border border-[#e8e2d5] rounded-xl text-xs text-[#2c1b15] focus:outline-none focus:border-[#c88a29] disabled:opacity-60"
              />
              <p className="mt-1 text-[10px] text-[#a2958b]">
                0 = no maximum limit
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#efe4cf] bg-[#fdfaf4] px-3.5 py-2.5 text-[11px] text-[#61554d]">
            Example: if Team Lead minimum is ₹1,000, a request of ₹999 is blocked;
            ₹1,000 or more is allowed.
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            {withdrawalSaved && (
              <span className="text-xs text-[#0d7a3e] font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Withdrawal settings saved
              </span>
            )}
            <button
              type="button"
              disabled={withdrawalLoading || withdrawalSaving}
              onClick={handleSaveWithdrawal}
              className="px-5 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {withdrawalSaving ? 'Saving…' : 'Save withdrawal settings'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default SettingsPage;

