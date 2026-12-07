import React, { useCallback, useEffect, useState } from 'react';
import { Activity, CheckCircle2, Loader2, RotateCcw, Server, XCircle } from 'lucide-react';
import { api } from '../../../services/api';
import { notificationsService } from '../../notifications/services/notifications.service';

export function SystemDevPanel() {
  const [checking, setChecking] = useState(true);
  const [health, setHealth] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [error, setError] = useState('');

  const runCheck = useCallback(async () => {
    setChecking(true);
    setError('');
    const startedAt = performance.now();
    try {
      const [healthRes, notifMeta] = await Promise.all([
        api.get('/health'),
        notificationsService.getNotifications({ page: 1, limit: 1 }),
      ]);
      setLatencyMs(Number((performance.now() - startedAt).toFixed(2)));
      setHealth(healthRes.data);
      setPushEnabled(Boolean(notifMeta?.meta?.pushEnabled));
    } catch (err) {
      setError(err.message || 'Health check failed.');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const startedAt = performance.now();

    Promise.all([
      api.get('/health'),
      notificationsService.getNotifications({ page: 1, limit: 1 }),
    ])
      .then(([healthRes, notifMeta]) => {
        if (!active) return;
        setLatencyMs(Number((performance.now() - startedAt).toFixed(2)));
        setHealth(healthRes.data);
        setPushEnabled(Boolean(notifMeta?.meta?.pushEnabled));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Health check failed.');
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-[#e8e2d5] shadow-2xs overflow-hidden">
      <div className="px-6 py-4 bg-linear-to-r from-[#2c1b15] to-[#4a2f24] text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Server className="w-4 h-4 text-[#f5bc5b]" />
          <h2 className="text-sm font-bold">API &amp; Firebase System Check</h2>
        </div>
        <button
          type="button"
          onClick={runCheck}
          disabled={checking}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          <span>Re-check</span>
        </button>
      </div>

      <div className="p-6 text-xs space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-[#fee2e2] border border-red-200 text-[#991b1b] font-semibold">
            {error}
          </div>
        )}

        {checking ? (
          <div className="py-8 flex items-center justify-center gap-2 text-[#7a6e67]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Checking backend &amp; FCM status...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                <div className="text-[11px] text-[#7a6e67]">Backend API</div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#2c1b15]">
                  {health?.success ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0f7642]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#b91c1c]" />
                  )}
                  <span>{health?.success ? 'Online' : 'Offline'}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                <div className="text-[11px] text-[#7a6e67]">Firebase Push (FCM)</div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#2c1b15]">
                  {pushEnabled ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0f7642]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#b91c1c]" />
                  )}
                  <span>{pushEnabled ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#faf7f0] border border-[#e8e2d5]">
                <div className="text-[11px] text-[#7a6e67]">Response Latency</div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#2c1b15]">
                  <Activity className="w-4 h-4 text-[#9e6212]" />
                  <span>{latencyMs != null ? `${latencyMs} ms` : '—'}</span>
                </div>
              </div>
            </div>

            {health && (
              <pre className="p-3.5 rounded-xl bg-[#1e1512] text-[#f3e6d4] text-[11px] overflow-x-auto leading-relaxed">
                {JSON.stringify(health, null, 2)}
              </pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default SystemDevPanel;

