import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  CreditCard,
  Loader2,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import CustomSelect from '../../../components/common/CustomSelect';
import UserSearchPicker from './UserSearchPicker';
import { transactionsService } from '../../reports/services/transactions.service';
import { notificationsService } from '../../notifications/services/notifications.service';
import { notify } from '../../../utils/notify';

const STATUS_BADGE = {
  Success: 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]',
  Pending: 'bg-[#fef1db] text-[#b46500] border-[#fbd398]',
  Failed: 'bg-[#fee2e2] text-[#b91c1c] border-red-200',
};

export function PaymentDevPanel() {
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [latencyMs, setLatencyMs] = useState(null);
  const [error, setError] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  // Payment push test form
  const [userId, setUserId] = useState('');
  const [selectedAccountModel, setSelectedAccountModel] = useState('');
  const [amount, setAmount] = useState('1000');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [reference, setReference] = useState('');
  const [sendingAlert, setSendingAlert] = useState(false);
  const [alertResult, setAlertResult] = useState(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    const startedAt = performance.now();
    try {
      const res = await transactionsService.getTransactions({
        page: 1,
        limit: 15,
        type: typeFilter,
        status: statusFilter,
        search,
      });
      setLatencyMs(Number((performance.now() - startedAt).toFixed(2)));
      setTransactions(res.transactions || []);
      if (!selectedTx && res.transactions?.length) {
        setSelectedTx(res.transactions[0]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, search, selectedTx]);

  useEffect(() => {
    let active = true;
    const startedAt = performance.now();

    transactionsService
      .getTransactions({
        page: 1,
        limit: 15,
        type: typeFilter,
        status: statusFilter,
        search,
      })
      .then((res) => {
        if (!active) return;
        setLatencyMs(Number((performance.now() - startedAt).toFixed(2)));
        setTransactions(res.transactions || []);
        setSelectedTx((prev) => prev || res.transactions?.[0] || null);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load transactions.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [typeFilter, statusFilter, search]);

  const handleSendPaymentAlert = async (e) => {
    e.preventDefault();
    if (!userId.trim()) {
      notify.error('Enter a Customer / User ID to send test payment alert.');
      return;
    }

    try {
      setSendingAlert(true);
      const refText = reference.trim() || `DEV-PAY-${Date.now().toString().slice(-6)}`;
      const startedAt = performance.now();
      const res = await notificationsService.sendNotification({
        audience: 'SINGLE',
        ...(selectedAccountModel ? { accountModel: selectedAccountModel } : {}),
        accountId: userId.trim(),
        type: 'PAYMENT',
        heading: `Payment Received · ₹${Number(amount || 0).toLocaleString('en-IN')}`,
        body: `Test ${paymentMode} payment (${refText}) of ₹${Number(amount || 0).toLocaleString('en-IN')} confirmed.`,
        saveInApp: true,
      });
      const clientRoundTripMs = Number((performance.now() - startedAt).toFixed(2));
      setAlertResult({ ...res, clientRoundTripMs });

      const sentCount = res?.push?.sentCount || 0;
      const reason = res?.push?.reason;
      if (sentCount > 0) {
        notify.success(`Payment alert delivered to ${sentCount} device(s).`);
      } else if (reason) {
        notify.error(`Push not delivered: ${reason}`);
      } else {
        notify.error('Payment alert saved, but 0 devices received the push.');
      }
    } catch (err) {
      notify.error(err.message || 'Failed to send payment alert.');
    } finally {
      setSendingAlert(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Live Transaction / Payment Logs */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-linear-to-r from-[#2c1b15] to-[#4a2f24] text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-4 h-4 text-[#f5bc5b]" />
            <h2 className="text-sm font-bold">Payment &amp; Transaction Logs</h2>
          </div>
          <div className="flex items-center gap-2">
            {latencyMs != null && (
              <span className="text-[11px] font-mono text-[#fbd398]">
                {latencyMs} ms
              </span>
            )}
            <button
              type="button"
              onClick={loadTransactions}
              disabled={loading}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
            >
              <RotateCcw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 bg-[#faf7f0] border-b border-[#e8e2d5] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7a6e67] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, name, phone..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#ded8cb] bg-white text-[#2c1b15] outline-none focus:border-[#c88a29]"
            />
          </div>

          <CustomSelect
            variant="surface"
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
            ariaLabel="Filter by transaction type"
            options={['All', 'Deposit', 'Withdrawal', 'Settlement']}
            className="w-full py-2 text-xs"
          />

          <CustomSelect
            variant="surface"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            ariaLabel="Filter by status"
            options={['All', 'Success', 'Pending', 'Failed']}
            className="w-full py-2 text-xs"
          />
        </div>

        {error ? (
          <div className="p-5 text-xs text-[#991b1b] bg-[#fee2e2] font-semibold">
            {error}
          </div>
        ) : loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#7a6e67]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading transactions...</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#7a6e67]">
            No payment transactions matched your filters.
          </div>
        ) : (
          <div className="divide-y divide-[#f3efe6] max-h-[420px] overflow-y-auto">
            {transactions.map((tx) => {
              const isSelected = selectedTx?.id === tx.id;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setSelectedTx(tx)}
                  className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#fef6e7]' : 'hover:bg-[#fcfaf5]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#2c1b15]">
                        {tx.customer}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#f3efe6] text-[#5a4e42]">
                        {tx.reference}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          STATUS_BADGE[tx.status] || STATUS_BADGE.Pending
                        }`}
                      >
                        {tx.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#7a6e67] mt-1">
                      {tx.type} · {tx.mode} · {tx.date}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-[#2c1b15] shrink-0">
                    {tx.amount}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Payment Alert Tester + Selected Payload */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#faf7f0] border-b border-[#e8e2d5] flex items-center gap-2">
            <Send className="w-4 h-4 text-[#9e6212]" />
            <h3 className="text-sm font-bold text-[#2c1b15]">
              Test Payment Push Alert
            </h3>
          </div>

          <form onSubmit={handleSendPaymentAlert} className="p-5 space-y-3 text-xs">
            <UserSearchPicker
              value={userId}
              onChange={(nextId, person) => {
                setUserId(nextId);
                setSelectedAccountModel(person?.model || '');
              }}
              placeholder="Search customer or agent name..."
              idPlaceholder="Paste Customer / Agent ID..."
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#2c1b15] mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#ded8cb] bg-[#faf7f0] text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#2c1b15] mb-1">
                  Mode
                </label>
                <CustomSelect
                  variant="surface"
                  value={paymentMode}
                  onChange={(val) => setPaymentMode(val)}
                  ariaLabel="Payment mode"
                  options={['UPI', 'BANK', 'CARD', 'NETBANKING']}
                  className="w-full py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#2c1b15] mb-1">
                Reference (optional)
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 rounded-xl border border-[#ded8cb] bg-[#faf7f0] font-mono text-[#2c1b15] outline-none focus:bg-white focus:border-[#c88a29]"
              />
            </div>

            <button
              type="submit"
              disabled={sendingAlert}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2c1b15] hover:bg-[#1a0f0b] text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {sendingAlert ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5 text-[#f5bc5b]" />
              )}
              <span>{sendingAlert ? 'Sending...' : 'Send Payment Alert'}</span>
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#faf7f0] border-b border-[#e8e2d5] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#9e6212]" />
              <h3 className="text-sm font-bold text-[#2c1b15]">
                {alertResult ? 'Payment Alert Output' : 'Selected Transaction JSON'}
              </h3>
            </div>
            {alertResult?.push && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  alertResult.push.success
                    ? 'bg-[#e7f7ed] text-[#0f7642] border-[#bfe6cd]'
                    : 'bg-[#fee2e2] text-[#b91c1c] border-red-200'
                }`}
              >
                {alertResult.push.success ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                {alertResult.push.success ? 'Success' : 'Failed / Skipped'}
              </span>
            )}
          </div>
          <div className="p-4 space-y-3 text-xs">
            {alertResult?.push && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                    <div className="text-[10px] text-[#7a6e67]">Tokens Sending</div>
                    <div className="text-sm font-bold text-[#2c1b15]">
                      {alertResult.push.targetTokens ?? '—'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                    <div className="text-[10px] text-[#7a6e67]">Sent / Failed</div>
                    <div className="text-sm font-bold text-[#2c1b15]">
                      {alertResult.push.sentCount ?? 0} / {alertResult.push.failureCount ?? 0}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                    <div className="text-[10px] text-[#7a6e67]">Backend Duration</div>
                    <div className="text-sm font-bold text-[#2c1b15]">
                      {alertResult.push.durationMs != null
                        ? `${alertResult.push.durationMs} ms`
                        : '—'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                    <div className="text-[10px] text-[#7a6e67]">Round-trip Time</div>
                    <div className="text-sm font-bold text-[#2c1b15]">
                      {alertResult.clientRoundTripMs} ms
                    </div>
                  </div>
                </div>
                {alertResult.push.reason && (
                  <div className="p-2.5 rounded-xl bg-[#fef1db] border border-[#fbd398] text-[#9e6212] font-semibold">
                    Reason: {alertResult.push.reason}
                  </div>
                )}
              </>
            )}
            <pre className="p-3 rounded-xl bg-[#1e1512] text-[#f3e6d4] text-[11px] overflow-x-auto max-h-60 leading-relaxed">
              {JSON.stringify(alertResult || selectedTx || { info: 'Select a transaction or send a payment alert' }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentDevPanel;

