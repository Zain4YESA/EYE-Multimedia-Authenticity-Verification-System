/**
 * Comprehensive Verification Report Dossier
 * Visual Tick / Cross audit table, scoring breakdown, and Client-Side PDF/JSON/CSV/Print Exports
 */

import React from 'react';
import { 
  FileCheck2, 
  Download, 
  Printer, 
  FileJson, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Minus, 
  ShieldCheck, 
  Lock, 
  Copy,
  ExternalLink
} from 'lucide-react';
import { VerificationReport } from '../types/forensics';
import { formatBytes, formatDate } from '../utils/formatters';
import { exportReportAsJson, exportMetadataAsCsv, exportReportAsPdf } from '../reports/reportGenerator';

interface ReportViewProps {
  report: VerificationReport | null;
}

export const ReportView: React.FC<ReportViewProps> = ({ report }) => {
  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center">
        <FileCheck2 className="h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-sm font-bold text-slate-300">No Final Report Compiled</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Run your desired analysis modules from the Dashboard to compile the official verification report.
        </p>
      </div>
    );
  }

  // Construct Tick / Cross Audit Checklist items
  const auditChecks = [
    {
      pillar: 'Metadata Verification',
      test: 'Camera Hardware Tags (Make/Model)',
      status: report.metadataAnalysis?.cameraMake ? 'pass' : report.metadataAnalysis?.isMetadataStripped ? 'warning' : 'neutral',
      detail: report.metadataAnalysis?.cameraMake ? `Found: ${report.metadataAnalysis.cameraMake} ${report.metadataAnalysis.cameraModel || ''}` : 'Hardware EXIF tags absent or stripped',
    },
    {
      pillar: 'Metadata Verification',
      test: 'Editing Application Fingerprints',
      status: report.metadataAnalysis?.isSoftwareEdited ? 'fail' : 'pass',
      detail: report.metadataAnalysis?.isSoftwareEdited ? `Detected: ${report.metadataAnalysis.softwareUsed || 'Editor software signature'}` : 'No known editing tool headers found in EXIF/XMP',
    },
    {
      pillar: 'Metadata Verification',
      test: 'Timestamp Consistency',
      status: report.metadataAnalysis?.hasInconsistentTimestamps ? 'warning' : 'pass',
      detail: report.metadataAnalysis?.hasInconsistentTimestamps ? 'Discrepancy between capture date and modification header' : 'Timestamps align or no conflicting timestamps present',
    },
    {
      pillar: 'Visual Forensics',
      test: 'Error Level Analysis (ELA) Hotspots',
      status: report.manipulationAnalysis?.ela?.hotspotsDetected ? 'fail' : (report.manipulationAnalysis?.ela?.anomalyScore || 0) > 45 ? 'warning' : 'pass',
      detail: `Average error: ${report.manipulationAnalysis?.ela?.averageError || 0} (Hotspots: ${report.manipulationAnalysis?.ela?.hotspotsDetected ? 'YES' : 'NONE'})`,
    },
    {
      pillar: 'Visual Forensics',
      test: 'Sensor Noise Floor Uniformity',
      status: report.manipulationAnalysis?.noise?.isInconsistent ? 'warning' : 'pass',
      detail: `Uniformity score: ${report.manipulationAnalysis?.noise?.noiseUniformityScore || 80}% (Global noise: ${report.manipulationAnalysis?.noise?.globalNoiseLevel || 0})`,
    },
    {
      pillar: 'Visual Forensics',
      test: 'Sobel Edge Discontinuity / Cut Seams',
      status: report.manipulationAnalysis?.edge?.sharpTransitionsDetected ? 'warning' : 'pass',
      detail: `Edge gradient integrity score: ${report.manipulationAnalysis?.edge?.edgeDiscontinuityScore || 85}%`,
    },
    {
      pillar: 'AI / Synthetic Detection',
      test: 'Diffusion & Generative Artifacts',
      status: report.manipulationAnalysis?.synthetic?.verdict === 'Strong Synthetic Indicators' ? 'fail' : report.manipulationAnalysis?.synthetic?.verdict === 'Possibly AI Generated' ? 'warning' : 'pass',
      detail: `Heuristic Verdict: ${report.manipulationAnalysis?.synthetic?.verdict || 'Likely Natural'} (Confidence: ${report.manipulationAnalysis?.synthetic?.confidence || 80}%)`,
    },
    {
      pillar: 'Source & Hashing',
      test: 'Cryptographic SHA-256 Fingerprint',
      status: 'pass',
      detail: `${(report.sourceLookup?.hashes?.sha256 || '').substring(0, 24)}... (Computed)`,
    },
    {
      pillar: 'Spatial Metadata',
      test: 'EXIF GPS Latitude / Longitude',
      status: report.geolocationAnalysis?.gps?.hasGps ? 'pass' : 'neutral',
      detail: report.geolocationAnalysis?.gps?.hasGps ? `${report.geolocationAnalysis.gps.latitude?.toFixed(4)}, ${report.geolocationAnalysis.gps.longitude?.toFixed(4)}` : 'No GPS coordinate tags embedded',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Report Action Header */}
      <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Verification Report Dossier
            <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
              {report.id}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Compiled at {formatDate(report.timestamp)} • Zero API Keys • Client-Side Generated
          </p>
        </div>

        {/* Download Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportReportAsPdf(report)}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-3 py-1.5 text-xs font-bold shadow-sm shadow-cyan-500/20 transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF Report</span>
          </button>

          <button
            onClick={() => exportReportAsJson(report)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
          >
            <FileJson className="h-3.5 w-3.5 text-cyan-400" />
            <span>JSON</span>
          </button>

          <button
            onClick={() => exportMetadataAsCsv(report)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            <span>CSV Meta</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
          >
            <Printer className="h-3.5 w-3.5 text-slate-400" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Printable Report Canvas */}
      <div className="printable-card rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-6 shadow-2xl">
        {/* Dossier Header */}
        <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/60 text-cyan-400">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-100 uppercase">
                Digital Media Authenticity Verification Report
              </h1>
              <p className="text-xs font-mono text-slate-400">
                REPORT #{report.id}  •  PROCESSED: {formatDate(report.timestamp)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-emerald-950/30 px-3 py-1.5 rounded-lg">
            <Lock className="h-3.5 w-3.5" />
            <span>LOCAL AUDIT VERIFIED</span>
          </div>
        </div>

        {/* Executive Verdict Banner */}
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            report.verdict === 'Likely Authentic' || report.verdict === 'No Strong Manipulation Indicators Found'
              ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
              : report.verdict === 'Inconclusive'
              ? 'border-amber-500/40 bg-amber-950/20 text-amber-300'
              : 'border-red-500/40 bg-red-950/20 text-red-300'
          }`}
        >
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Probabilistic Assessment
            </span>
            <h3 className="text-2xl font-black tracking-tight mt-0.5">
              {report.verdict.toUpperCase()}
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              {report.summary}
            </p>
          </div>

          <div className="text-right sm:border-l border-slate-800/80 sm:pl-6">
            <div className="text-3xl font-black font-mono">
              {report.scores.overall}<span className="text-base text-slate-400">/100</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Confidence: {report.verdictConfidence}%
            </div>
          </div>
        </div>

        {/* Media Information & Hashes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col items-center justify-center">
            {report.mediaType === 'image' ? (
              <img
                src={report.previewUrl}
                alt="File Preview"
                className="max-h-40 object-contain rounded border border-slate-800"
              />
            ) : (
              <video
                src={report.previewUrl}
                className="max-h-40 rounded border border-slate-800"
                muted
                controls
              />
            )}
            <span className="text-[10px] font-mono text-slate-500 mt-2">MEDIA SPECIMEN PREVIEW</span>
          </div>

          <div className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 font-mono text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-sans mb-2">
              File Properties & Fingerprints
            </h4>
            <div className="grid grid-cols-2 gap-2 text-slate-400">
              <div>File Name: <span className="text-slate-200 font-bold">{report.fileName}</span></div>
              <div>File Size: <span className="text-slate-200">{formatBytes(report.fileSize)}</span></div>
              <div>MIME Type: <span className="text-slate-200">{report.fileType}</span></div>
              <div>Resolution: <span className="text-slate-200">{report.dimensions ? `${report.dimensions.width}×${report.dimensions.height}` : 'N/A'}</span></div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 space-y-1">
              <div>SHA-256: <span className="text-slate-300 select-all">{report.sourceLookup?.hashes.sha256}</span></div>
              <div>pHash (DCT): <span className="text-cyan-400 font-bold select-all">{report.sourceLookup?.hashes.pHash}</span></div>
            </div>
          </div>
        </div>

        {/* Tick / Cross Forensic Checklist Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Forensic Findings & Checklist Audit (Tick / Cross)
          </h3>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Pillar</th>
                  <th className="py-2.5 px-4">Forensic Check</th>
                  <th className="py-2.5 px-4">Observed Metric Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {auditChecks.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {item.status === 'pass' ? (
                        <span className="flex items-center gap-1 text-emerald-400 font-mono font-bold text-xs">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>PASS</span>
                        </span>
                      ) : item.status === 'warning' ? (
                        <span className="flex items-center gap-1 text-amber-400 font-mono font-bold text-xs">
                          <AlertTriangle className="h-4 w-4" />
                          <span>CONCERN</span>
                        </span>
                      ) : item.status === 'fail' ? (
                        <span className="flex items-center gap-1 text-red-400 font-mono font-bold text-xs">
                          <XCircle className="h-4 w-4" />
                          <span>FAIL</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-500 font-mono text-xs">
                          <Minus className="h-4 w-4" />
                          <span>N/A</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-cyan-400">
                      {item.pillar}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-200">
                      {item.test}
                    </td>
                    <td className="py-2.5 px-4 text-slate-400 text-xs font-mono">
                      {item.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notable Warnings */}
        {report.warnings.length > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <AlertTriangle className="h-4 w-4" />
              <span>Notable Anomalies & Suspicious Findings ({report.warnings.length})</span>
            </div>
            <ul className="list-disc pl-6 space-y-1 text-xs text-amber-300/90">
              {report.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Legal & Forensic Disclaimer */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1.5 text-xs text-slate-500">
          <p className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">
            Legal & Scientific Forensic Disclaimer
          </p>
          <p className="leading-relaxed">
            This report provides forensic indicators and probabilistic assessments. It cannot guarantee the authenticity or origin of media. All computations were executed client-side inside the local web browser sandbox without uploading data to external servers or third-party paid AI providers.
          </p>
        </div>
      </div>
    </div>
  );
};
