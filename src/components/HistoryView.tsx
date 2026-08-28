/**
 * History & Privacy Audit Manager
 * Displays locally persisted reports stored in IndexedDB and provides full data purge controls
 */

import React, { useState } from 'react';
import { 
  History, 
  Trash2, 
  Search, 
  FileText, 
  ShieldCheck, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Download,
  Eye
} from 'lucide-react';
import { VerificationReport } from '../types/forensics';
import { formatDate, formatBytes } from '../utils/formatters';

interface HistoryViewProps {
  reports: VerificationReport[];
  onSelectReport: (report: VerificationReport) => void;
  onDeleteReport: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  reports,
  onSelectReport,
  onDeleteReport,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filtered = reports.filter(
    (r) =>
      r.fileName.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.verdict.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Local Audit Log & Storage
            <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
              {reports.length} Saved Records
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            All reports are stored strictly in your browser&apos;s IndexedDB database. No data leaves your machine.
          </p>
        </div>

        {reports.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-950/20 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-400" />
            <span>Purge All Stored Data</span>
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="rounded-2xl border border-red-500/40 bg-slate-950 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-100">Confirm Local Data Purge</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              This will permanently delete all {reports.length} stored verification records and local cache from this browser. This operation cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClearAll();
                  setShowClearConfirm(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors"
              >
                Yes, Purge All Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Input */}
      {reports.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search past verification reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      )}

      {/* Reports Table / List */}
      {filtered.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-950/80 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4">Report ID & Date</th>
                <th className="py-3 px-4">File Specimen</th>
                <th className="py-3 px-4">Verdict</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-cyan-400 text-xs">{r.id}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{formatDate(r.timestamp)}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-200 truncate max-w-xs">{r.fileName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {formatBytes(r.fileSize)} • {r.mediaType.toUpperCase()}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                        r.verdict === 'Likely Authentic' || r.verdict === 'No Strong Manipulation Indicators Found'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : r.verdict === 'Inconclusive'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          : 'bg-red-500/10 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {r.verdict}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-200">
                    {r.scores.overall}/100
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => onSelectReport(r)}
                      className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-cyan-500 hover:text-slate-950 transition-colors font-medium"
                    >
                      <Eye className="h-3 w-3" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => onDeleteReport(r.id)}
                      className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-800 p-1 text-slate-400 hover:text-red-400 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-8 text-center space-y-2">
          <History className="h-8 w-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-300">No Past Verification Reports</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Reports generated during your analysis sessions will appear here for audit trail reference.
          </p>
        </div>
      )}

      {/* Privacy Architecture Guarantee Section */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
        <div className="flex items-center gap-2 text-slate-200">
          <Lock className="h-4 w-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider">
            Privacy Architecture & Zero-Telemetry Guarantee
          </h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          The Multimedia Authenticity Verification System operates entirely client-side. Uploaded images, video frames, EXIF metadata, and cryptographic hashes remain strictly in your local device memory and sandboxed browser session. No images or telemetry are ever transmitted to cloud servers.
        </p>
      </div>
    </div>
  );
};
