import React, { useEffect, useState } from 'react';
import { ArrowRight, Code2, FileDiff, Info, X } from 'lucide-react';
import SideDrawer from '../../../components/common/SideDrawer';

const KIND_BADGE = {
  changed: 'bg-[#fef4e6] text-[#9e6212] border-[#f6dfb8]',
  added: 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]',
  removed: 'bg-[#fee2e2] text-[#991b1b] border-[#fecaca]',
  unchanged: 'bg-[#f5f1e9] text-[#73665c] border-[#e6dfd1]',
};

const KIND_LABEL = {
  changed: 'Updated',
  added: 'Added',
  removed: 'Removed',
  unchanged: 'No change',
};

export function AuditDetailModal({ log, parsed, entry, isOpen, onClose }) {
  const [viewMode, setViewMode] = useState('diff'); // 'diff' | 'raw'
  const [cached, setCached] = useState(null);

  useEffect(() => {
    const nextLog = log || entry?.log;
    const nextParsed = parsed || entry?.parsed;
    if (nextLog && nextParsed) {
      setCached({ log: nextLog, parsed: nextParsed });
    }
  }, [log, parsed, entry]);

  const currentLog = log || entry?.log || cached?.log;
  const currentParsed = parsed || entry?.parsed || cached?.parsed;

  if (!currentLog || !currentParsed) return null;

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      width="xl"
      showClose={false}
      bodyClassName="p-6 space-y-4"
      header={
        <div className="px-5 py-4 bg-linear-to-r from-[#2c1b15] via-[#3d2a22] to-[#c88a29] text-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-[#f3e6d4]/90 font-medium">
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-white font-semibold">
                {currentLog.user}
              </span>
              <span>•</span>
              <span className="font-mono">{currentLog.timestamp}</span>
            </div>
            <h3 className="mt-1.5 text-base font-bold tracking-tight">
              {currentLog.action} —{' '}
              <span className="text-[#fde4b4]">{currentLog.entity}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close audit detail"
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#2c1b15] hover:bg-[#432b22] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      {/* Plain-English Summary */}
      <div className="rounded-xl border border-[#ecd9b8] bg-[#faf0da]/70 px-4 py-3 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#9e6212] mt-0.5 shrink-0" />
        <div className="text-xs text-[#2c1b15]">
          <p className="font-bold text-[11px] uppercase tracking-wider text-[#8a6d3b]">
            What Happened
          </p>
          <p className="mt-0.5 leading-relaxed font-medium">{currentParsed.summary}</p>
        </div>
      </div>

      {/* Toggle Diff vs Raw */}
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#73665c]">
          {viewMode === 'diff'
            ? `Field Changes (${currentParsed.changes.length})`
            : 'Raw Immutable Snapshot'}
        </h4>
        <div className="inline-flex p-0.5 rounded-xl bg-[#f5efe4] border border-[#e6dfd1] text-xs">
          <button
            type="button"
            onClick={() => setViewMode('diff')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              viewMode === 'diff'
                ? 'bg-[#2c1b15] text-white'
                : 'text-[#61554d] hover:text-[#2c1b15]'
            }`}
          >
            <FileDiff className="w-3.5 h-3.5" />
            <span>Readable Diff</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('raw')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              viewMode === 'raw'
                ? 'bg-[#2c1b15] text-white'
                : 'text-[#61554d] hover:text-[#2c1b15]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Raw Data</span>
          </button>
        </div>
      </div>

      {viewMode === 'diff' ? (
        <div className="rounded-xl border border-[#e8e2d5] overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#faf6ee] border-b border-[#ece4d4] text-[10.5px] uppercase tracking-wider text-[#8a6d3b]">
                <th className="py-2.5 px-3.5 font-semibold">Field</th>
                <th className="py-2.5 px-3.5 font-semibold">Type</th>
                <th className="py-2.5 px-3.5 font-semibold">Before</th>
                <th className="py-2.5 px-3.5 font-semibold">After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3ede1] table-body-reveal">
              {currentParsed.changes.map((item) => (
                <tr key={item.key} className="align-top hover:bg-[#fcfaf5]">
                  <td className="py-2.5 px-3.5 font-semibold text-[#2c1b15] whitespace-nowrap">
                    {item.label}
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        KIND_BADGE[item.kind] || KIND_BADGE.changed
                      }`}
                    >
                      {KIND_LABEL[item.kind] || 'Updated'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="inline-block rounded-lg bg-[#fee2e2]/70 text-[#991b1b] border border-[#fecaca] px-2 py-0.5 text-[11px] break-all">
                      {item.before}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-start gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5 text-[#8f8278] mt-1 shrink-0 hidden sm:block" />
                      <span className="inline-block rounded-lg bg-[#dcfce7]/70 text-[#166534] border border-[#bbf7d0] px-2 py-0.5 text-[11px] break-all">
                        {item.after}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#fecaca] bg-[#fee2e2]/40 p-3">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#991b1b] mb-1.5">
              Before (Raw)
            </p>
            <pre className="text-[11px] font-mono text-[#7f1d1d] whitespace-pre-wrap break-all max-h-64 overflow-y-auto">
              {currentParsed.beforeJson
                ? JSON.stringify(currentParsed.beforeJson, null, 2)
                : currentLog.before}
            </pre>
          </div>
          <div className="rounded-xl border border-[#bbf7d0] bg-[#dcfce7]/40 p-3">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#166534] mb-1.5">
              After (Raw)
            </p>
            <pre className="text-[11px] font-mono text-[#14532d] whitespace-pre-wrap break-all max-h-64 overflow-y-auto">
              {currentParsed.afterJson
                ? JSON.stringify(currentParsed.afterJson, null, 2)
                : currentLog.after}
            </pre>
          </div>
        </div>
      )}
    </SideDrawer>
  );
}

export default AuditDetailModal;
