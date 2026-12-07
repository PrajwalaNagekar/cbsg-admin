import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Loader2,
  Send,
  XCircle,
} from 'lucide-react';
import CustomSelect from '../../../components/common/CustomSelect';
import UserSearchPicker from './UserSearchPicker';
import { notificationsService } from '../../notifications/services/notifications.service';
import { notify } from '../../../utils/notify';

const TYPE_OPTIONS = [
  { value: 'INFO', label: 'Info' },
  { value: 'SUCCESS', label: 'Success' },
  { value: 'WARNING', label: 'Warning' },
  { value: 'ERROR', label: 'Error' },
  { value: 'PAYMENT', label: 'Payment' },
  { value: 'RECIEPT', label: 'Receipt' },
  { value: 'BOOKING', label: 'Booking' },
  { value: 'KYC', label: 'KYC' },
  { value: 'SYSTEM', label: 'System' },
];

const AUDIENCE_OPTIONS = [
  { value: 'USER', label: 'All Customers' },
  { value: 'MANAGER', label: 'All Executive Managers' },
  { value: 'TEAM_LEAD', label: 'All Team Leads' },
  { value: 'STAFF', label: 'All Field Staff' },
  { value: 'ADMIN', label: 'Admins' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'SINGLE', label: 'Single User (by ID or Select)' },
  { value: 'TOPIC', label: 'FCM Topic' },
];

const INITIAL_COMPOSE = {
  audience: 'USER',
  accountModel: '',
  accountId: '',
  topic: '',
  type: 'INFO',
  heading: '',
  body: '',
  link: '',
  saveInApp: true,
};

export function MessageDevPanel() {
  const [composeForm, setComposeForm] = useState(INITIAL_COMPOSE);
  const [sending, setSending] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [lastError, setLastError] = useState('');

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!composeForm.heading.trim() || !composeForm.body.trim()) {
      notify.error('Title and message are required.');
      return;
    }
    if (composeForm.audience === 'SINGLE' && !composeForm.accountId.trim()) {
      notify.error('Enter a user ID or select a recipient.');
      return;
    }
    if (composeForm.audience === 'TOPIC' && !composeForm.topic.trim()) {
      notify.error('Enter an FCM topic name.');
      return;
    }

    try {
      setSending(true);
      setLastError('');
      const payload = {
        heading: composeForm.heading.trim(),
        body: composeForm.body.trim(),
        type: composeForm.type,
        audience: composeForm.audience,
        saveInApp: composeForm.saveInApp,
        ...(composeForm.link.trim() ? { link: composeForm.link.trim() } : {}),
        ...(composeForm.audience === 'SINGLE'
          ? {
              ...(composeForm.accountModel
                ? { accountModel: composeForm.accountModel }
                : {}),
              accountId: composeForm.accountId.trim(),
            }
          : {}),
        ...(composeForm.audience === 'TOPIC'
          ? { topic: composeForm.topic.trim() }
          : {}),
      };

      const startedAt = performance.now();
      const result = await notificationsService.sendNotification(payload);
      const clientRoundTripMs = Number((performance.now() - startedAt).toFixed(2));

      setLastResult({
        ...result,
        clientRoundTripMs,
      });

      const sentCount = result?.push?.sentCount || 0;
      const reason = result?.push?.reason;
      if (sentCount > 0) {
        notify.success(`Notification sent & delivered to ${sentCount} device(s).`);
      } else if (reason) {
        notify.error(`Push not delivered: ${reason}`);
      } else {
        notify.error('Notification saved, but 0 devices received the push.');
      }
    } catch (err) {
      const msg = err.message || 'Failed to send notification.';
      setLastError(msg);
      notify.error(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Send Push Notification Section */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-linear-to-r from-[#2c1b15] to-[#4a2f24] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Send className="w-4 h-4 text-[#f5bc5b]" />
            <h2 className="text-sm font-bold">Send Push Notification</h2>
          </div>
          <span className="text-[11px] text-white/70 font-mono">
            POST /admin/notifications/send
          </span>
        </div>

        <form onSubmit={handleSendSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#2c1b15] mb-1">
                Target Audience
              </label>
              <CustomSelect
                variant="surface"
                value={composeForm.audience}
                onChange={(val) =>
                  setComposeForm((prev) => ({
                    ...prev,
                    audience: val,
                    accountId: '',
                  }))
                }
                ariaLabel="Target Audience"
                options={AUDIENCE_OPTIONS}
                className="w-full py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-[#2c1b15] mb-1">
                Category
              </label>
              <CustomSelect
                variant="surface"
                value={composeForm.type}
                onChange={(val) =>
                  setComposeForm((prev) => ({ ...prev, type: val }))
                }
                ariaLabel="Category"
                options={TYPE_OPTIONS}
                className="w-full py-2.5 text-xs"
              />
            </div>
          </div>

          {composeForm.audience === 'SINGLE' && (
            <div className="space-y-3 p-3.5 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
              <div>
                <label className="block font-bold text-[#2c1b15] mb-1">
                  Account Type
                </label>
                <CustomSelect
                  variant="surface"
                  value={composeForm.accountModel}
                  onChange={(val) =>
                    setComposeForm((prev) => ({
                      ...prev,
                      accountModel: val,
                    }))
                  }
                  ariaLabel="Account Type"
                  options={[
                    { value: '', label: 'Auto Detect by ID' },
                    { value: 'Customer', label: 'Customer' },
                    { value: 'Agent', label: 'Agent' },
                    { value: 'Admin', label: 'Admin' },
                  ]}
                  className="w-full py-2.5 text-xs"
                />
              </div>

              <UserSearchPicker
                value={composeForm.accountId}
                accountModelFilter={composeForm.accountModel}
                onChange={(nextId, person) =>
                  setComposeForm((prev) => ({
                    ...prev,
                    accountId: nextId,
                    accountModel: person?.model || prev.accountModel,
                  }))
                }
              />
            </div>
          )}

          {composeForm.audience === 'TOPIC' && (
            <div>
              <label className="block font-bold text-[#2c1b15] mb-1">
                FCM Topic Name
              </label>
              <input
                type="text"
                value={composeForm.topic}
                onChange={(e) =>
                  setComposeForm((prev) => ({ ...prev, topic: e.target.value }))
                }
                placeholder="e.g. all_customers"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-[#2c1b15] mb-1">
              Notification Title
            </label>
            <input
              type="text"
              value={composeForm.heading}
              onChange={(e) =>
                setComposeForm((prev) => ({ ...prev, heading: e.target.value }))
              }
              placeholder="e.g. Monthly Return Credited"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#2c1b15] mb-1">
              Message
            </label>
            <textarea
              rows={3}
              value={composeForm.body}
              onChange={(e) =>
                setComposeForm((prev) => ({ ...prev, body: e.target.value }))
              }
              placeholder="Write the alert or push notification message..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29] resize-none"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#2c1b15] mb-1">
              Deep Link (optional)
            </label>
            <input
              type="text"
              value={composeForm.link}
              onChange={(e) =>
                setComposeForm((prev) => ({ ...prev, link: e.target.value }))
              }
              placeholder="e.g. /dashboard"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#4f4338] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={composeForm.saveInApp}
              onChange={(e) =>
                setComposeForm((prev) => ({
                  ...prev,
                  saveInApp: e.target.checked,
                }))
              }
              className="accent-[#c88a29] rounded cursor-pointer"
            />
            <span>Also save to in-app notification feed</span>
          </label>

          <div className="pt-2 border-t border-[#f0ebdF] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setComposeForm(INITIAL_COMPOSE);
                setLastResult(null);
                setLastError('');
              }}
              className="px-4 py-2 rounded-xl border border-[#ded8cb] font-semibold text-[#2c1b15] hover:bg-[#faf7f0] cursor-pointer"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2c1b15] hover:bg-[#1a0f0b] text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {sending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5 text-[#f5bc5b]" />
              )}
              <span>{sending ? 'Sending...' : 'Send Notification'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Debug Output Panel */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
        <div className="px-5 py-4 bg-[#faf7f0] border-b border-[#e8e2d5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#9e6212]" />
            <h2 className="text-sm font-bold text-[#2c1b15]">
              Debug &amp; Delivery Output
            </h2>
          </div>
          {lastResult?.push && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                lastResult.push.success
                  ? 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]'
                  : 'bg-[#fee2e2] text-[#b91c1c] border-red-200'
              }`}
            >
              {lastResult.push.success ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              {lastResult.push.success ? 'Success' : 'Failed / Skipped'}
            </span>
          )}
        </div>

        <div className="p-5 text-xs space-y-4">
          {lastError && (
            <div className="p-3 rounded-xl bg-[#fee2e2] border border-red-200 text-[#991b1b] font-semibold">
              {lastError}
            </div>
          )}

          {!lastResult && !lastError ? (
            <div className="py-10 text-center text-[#7a6e67]">
              Send a test notification to inspect token counts, backend
              duration, and FCM delivery responses here and in the server
              terminal.
            </div>
          ) : lastResult ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                  <div className="text-[11px] text-[#7a6e67]">
                    Tokens Sending
                  </div>
                  <div className="text-base font-bold text-[#2c1b15] mt-0.5">
                    {lastResult.push?.targetTokens ?? '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                  <div className="text-[11px] text-[#7a6e67]">
                    Sent / Failed
                  </div>
                  <div className="text-base font-bold text-[#2c1b15] mt-0.5">
                    {lastResult.push?.sentCount ?? 0} /{' '}
                    {lastResult.push?.failureCount ?? 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                  <div className="text-[11px] text-[#7a6e67]">
                    Backend Duration
                  </div>
                  <div className="text-base font-bold text-[#2c1b15] mt-0.5">
                    {lastResult.push?.durationMs != null
                      ? `${lastResult.push.durationMs} ms`
                      : '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                  <div className="text-[11px] text-[#7a6e67]">
                    Round-trip Time
                  </div>
                  <div className="text-base font-bold text-[#2c1b15] mt-0.5">
                    {lastResult.clientRoundTripMs} ms
                  </div>
                </div>
              </div>

              {lastResult.push?.reason && (
                <div className="p-3 rounded-xl bg-[#fef1db] border border-[#fbd398] text-[#9e6212] font-semibold">
                  Reason: {lastResult.push.reason}
                </div>
              )}

              <div>
                <div className="font-bold text-[#2c1b15] mb-1.5">
                  Raw Response
                </div>
                <pre className="p-3 rounded-xl bg-[#1e1512] text-[#f3e6d4] text-[11px] overflow-x-auto max-h-72 leading-relaxed">
                  {JSON.stringify(lastResult, null, 2)}
                </pre>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default MessageDevPanel;

