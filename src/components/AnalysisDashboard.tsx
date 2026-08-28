/**
 * Analysis Dashboard Component
 * Manages the 4 forensic analysis pillars, execution pipeline, real-time log, and confidence gauge
 */

import React from 'react';
import { 
  FileText, 
  Cpu, 
  Search, 
  MapPin, 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  ShieldCheck,
  ChevronRight,
  Terminal
} from 'lucide-react';
import { 
  ActiveTab, 
  AnalysisStatus, 
  UploadedMedia, 
  VerificationReport 
} from '../types/forensics';

interface AnalysisDashboardProps {
  media: UploadedMedia | null;
  metadataStatus: AnalysisStatus;
  manipulationStatus: AnalysisStatus;
  sourceStatus: AnalysisStatus;
  geoStatus: AnalysisStatus;
  report: VerificationReport | null;
  isAnalyzingAny: boolean;
  selectedModules: {
    metadata: boolean;
    manipulation: boolean;
    source: boolean;
    geo: boolean;
  };
  onToggleModule: (moduleKey: 'metadata' | 'manipulation' | 'source' | 'geo') => void;
  onRunAnalysis: (moduleKey?: 'metadata' | 'manipulation' | 'source' | 'geo') => void;
  onResetAll: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  media,
  metadataStatus,
  manipulationStatus,
  sourceStatus,
  geoStatus,
  report,
  isAnalyzingAny,
  selectedModules,
  onToggleModule,
  onRunAnalysis,
  onResetAll,
  onNavigateTab,
}) => {
  const cards = [
    {
      id: 'metadata' as const,
      num: '01',
      title: 'Metadata Analysis',
      desc: 'Extraction of EXIF, XMP, and IPTC data including camera specs, timestamps, and editing fingerprints.',
      icon: FileText,
      status: metadataStatus,
      selected: selectedModules.metadata,
      tab: 'metadata' as ActiveTab,
      stats: report?.metadataAnalysis ? `${report.metadataAnalysis.fields.length} tags • ${report.metadataAnalysis.suspiciousFindings.length} anomalies` : undefined,
    },
    {
      id: 'manipulation' as const,
      num: '02',
      title: 'Forensic Signals',
      desc: 'Error Level Analysis (ELA), high-pass Laplacian noise pattern, and Sobel edge discontinuity inspection.',
      icon: Cpu,
      status: manipulationStatus,
      selected: selectedModules.manipulation,
      tab: 'forensics' as ActiveTab,
      stats: report?.manipulationAnalysis ? `ELA Anomaly: ${report.manipulationAnalysis.ela?.anomalyScore || 0}% • Noise: ${report.manipulationAnalysis.noise?.noiseUniformityScore || 0}%` : undefined,
    },
    {
      id: 'source' as const,
      num: '03',
      title: 'Reverse Search',
      desc: 'Cross-referencing perceptual hashes (aHash, dHash, pHash) against open public repository indexes.',
      icon: Search,
      status: sourceStatus,
      selected: selectedModules.source,
      tab: 'sourcelookup' as ActiveTab,
      stats: report?.sourceLookup ? `pHash: ${report.sourceLookup.hashes.pHash} • ${report.sourceLookup.publicMatches.length} CC matches` : undefined,
    },
    {
      id: 'geo' as const,
      num: '04',
      title: 'Geolocation',
      desc: 'Verification of embedded GPS hardware coordinates and spatial positioning on OpenStreetMap.',
      icon: MapPin,
      status: geoStatus,
      selected: selectedModules.geo,
      tab: 'geolocation' as ActiveTab,
      stats: report?.geolocationAnalysis ? (report.geolocationAnalysis.gps.hasGps ? `GPS: ${report.geolocationAnalysis.gps.latitude?.toFixed(4)}, ${report.geolocationAnalysis.gps.longitude?.toFixed(4)}` : 'No GPS Tags Present') : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-lg border border-[#1f2937] bg-[#0a0a0a] p-4">
        <div>
          <h2 className="text-sm font-bold tracking-widest text-white uppercase flex items-center gap-2">
            Forensic Inspection Modules
            <span className="text-[10px] font-mono text-cyan-400 font-normal">
              // 4 Core Pillars
            </span>
          </h2>
          <p className="text-[11px] text-gray-400 font-sans">
            Select desired analysis modules and execute verification pipeline locally.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onResetAll}
            disabled={!media || isAnalyzingAny}
            className="flex items-center gap-1.5 rounded border border-[#1f2937] bg-[#0f0f0f] px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:border-gray-600 hover:text-white transition-all disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            onClick={() => onRunAnalysis()}
            disabled={!media || isAnalyzingAny}
            className="flex items-center gap-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 text-[10px] font-bold uppercase tracking-widest shadow-md shadow-cyan-600/20 transition-all disabled:opacity-40"
          >
            {isAnalyzingAny ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Running Scan...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Initialize Deep Scan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4 Forensic Pillar Cards in Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const isCompleted = c.status === 'completed';
          const isAnalyzing = c.status === 'analyzing';

          return (
            <div
              key={c.id}
              className={`bg-[#0f0f0f] border rounded-lg p-4 flex flex-col justify-between transition-all ${
                isCompleted
                  ? 'border-emerald-500/40 bg-[#0b140f]'
                  : isAnalyzing
                  ? 'border-cyan-500/60 bg-[#09151d] ring-1 ring-cyan-500/30'
                  : 'border-[#1f2937] hover:border-gray-700'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={c.selected}
                        onChange={() => onToggleModule(c.id)}
                        disabled={isAnalyzingAny}
                        className="h-3.5 w-3.5 rounded border-gray-700 bg-black text-cyan-500 focus:ring-0"
                      />
                    </label>
                    <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">
                      {c.num}. {c.title}
                    </span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    isCompleted ? 'bg-emerald-400' : isAnalyzing ? 'bg-cyan-400 animate-ping' : 'bg-gray-700'
                  }`} />
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed mb-4 font-sans">
                  {c.desc}
                </p>

                {c.stats && (
                  <div className="mb-3 rounded border border-[#1f2937] bg-black/50 px-2 py-1 text-[10px] font-mono text-cyan-300">
                    {c.stats}
                  </div>
                )}
              </div>

              <div className="mt-auto space-y-2 pt-2 border-t border-[#1f2937]/80">
                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      isCompleted ? 'w-full bg-emerald-400' : isAnalyzing ? 'w-2/3 bg-cyan-400 animate-pulse' : 'w-0 bg-cyan-500'
                    }`}
                  />
                </div>
                
                <div className="flex items-center justify-between text-[10px] font-mono pt-1">
                  <span className={`uppercase ${
                    isCompleted ? 'text-emerald-400 font-bold' : isAnalyzing ? 'text-cyan-400 font-bold' : 'text-gray-600'
                  }`}>
                    Queue: {isCompleted ? 'COMPLETE' : isAnalyzing ? 'RUNNING' : 'IDLE'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onRunAnalysis(c.id)}
                      disabled={!media || isAnalyzingAny}
                      className="text-cyan-400 hover:text-cyan-300 text-[10px] font-bold uppercase disabled:opacity-30"
                    >
                      Run
                    </button>
                    {isCompleted && (
                      <button
                        onClick={() => onNavigateTab(c.tab)}
                        className="text-gray-400 hover:text-white text-[10px] uppercase flex items-center"
                      >
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-time System Log & Diagnostic Console */}
      <section className="bg-[#0f0f0f] border border-[#1f2937] rounded-lg p-4 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-3 border-b border-[#1f2937] pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-cyan-400" />
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              System Log & Real-Time Telemetry Console
            </h3>
          </div>
          <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider">
            Client-Side Sandbox Active
          </span>
        </div>

        <div className="font-mono text-[10px] space-y-1.5 text-gray-400 max-h-36 overflow-y-auto pr-2">
          <div className="flex gap-3">
            <span className="text-gray-600">[00:00:01]</span>
            <span className="text-cyan-400 font-bold">SYSTEM_INIT:</span>
            <span>Client-side WebAssembly forensic memory pool initialized... OK</span>
          </div>
          <div className="flex gap-3">
            <span className="text-gray-600">[00:00:02]</span>
            <span className="text-cyan-400 font-bold">PRIVACY:</span>
            <span>Zero telemetry mode engaged. All buffers bound locally.</span>
          </div>
          {media && (
            <div className="flex gap-3">
              <span className="text-gray-600">[00:00:03]</span>
              <span className="text-emerald-400 font-bold">MEDIA_INGEST:</span>
              <span>Loaded &quot;{media.name}&quot; ({media.dimensions ? `${media.dimensions.width}×${media.dimensions.height}px` : `${media.size} bytes`})</span>
            </div>
          )}
          {report && (
            <>
              <div className="flex gap-3">
                <span className="text-gray-600">[00:00:04]</span>
                <span className="text-cyan-400 font-bold">PIPELINE_DONE:</span>
                <span>Verification score computed at {report.scores.overall}/100 ({report.verdict})</span>
              </div>
              <div className="flex gap-3">
                <span className="text-gray-600">[00:00:05]</span>
                <span className="text-emerald-400 font-bold">DOSSIER_READY:</span>
                <span>Audit report ready for PDF and raw JSON export.</span>
              </div>
            </>
          )}
          <div className="flex gap-3">
            <span className="text-gray-600">[READY]</span>
            <span className="text-gray-500">Awaiting operational command execution.</span>
          </div>
        </div>
      </section>

      {/* Completed Verification Overview Box (if report is ready) */}
      {report && (
        <div className="rounded-lg border border-[#1f2937] bg-[#0a0a0a] p-6 shadow-xl shadow-black/50">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            {/* Score and Verdict */}
            <div className="flex items-start gap-5 flex-1">
              {/* HUD Confidence Dial */}
              <div className="flex flex-col items-center justify-center w-36 h-36 border border-[#1f2937] bg-[#050505] rounded-lg relative shrink-0">
                <div className={`text-3xl font-mono font-black ${
                  report.scores.overall >= 75 ? 'text-emerald-400' : report.scores.overall >= 50 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {report.scores.overall}%
                </div>
                <div className="text-[9px] text-gray-500 uppercase tracking-[0.2em] mt-1 font-mono">
                  Confidence Score
                </div>
                <svg className="absolute inset-0 w-full h-full p-2 pointer-events-none opacity-30">
                  <circle cx="50%" cy="50%" r="42%" stroke="#1f2937" strokeWidth="1.5" fill="none" strokeDasharray="4 4" />
                </svg>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                    Calculated Assessment Verdict
                  </span>
                  <span className="rounded bg-[#111] px-1.5 py-0.5 text-[9px] font-mono text-cyan-400 border border-[#1f2937]">
                    Confidence: {report.verdictConfidence}%
                  </span>
                </div>

                <h3
                  className={`text-xl font-bold tracking-wider uppercase ${
                    report.verdict === 'Likely Authentic' || report.verdict === 'No Strong Manipulation Indicators Found'
                      ? 'text-emerald-400'
                      : report.verdict === 'Inconclusive'
                      ? 'text-amber-400'
                      : 'text-red-400'
                  }`}
                >
                  {report.verdict}
                </h3>

                <p className="text-xs text-gray-300 max-w-xl leading-relaxed font-sans">
                  {report.summary}
                </p>
              </div>
            </div>

            {/* Pillar metric mini-bars */}
            <div className="w-full lg:w-72 space-y-2.5 border-t lg:border-t-0 lg:border-l border-[#1f2937] pt-4 lg:pt-0 lg:pl-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 border-b border-[#1f2937] pb-1">
                Final Assessment Breakdown
              </h4>
              <MetricRow label="Metadata Consistency" score={report.scores.metadataConsistency} />
              <MetricRow label="ELA Compression Integrity" score={report.scores.manipulationIntegrity} />
              <MetricRow label="Synthetic Signal Resistance" score={report.scores.syntheticIntegrity} />
              <MetricRow label="Source Hash Match" score={report.scores.sourceConsistency} />

              <div className="pt-3">
                <button
                  onClick={() => onNavigateTab('reports')}
                  className="w-full flex items-center justify-center gap-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 text-[10px] uppercase tracking-widest transition-all shadow-md shadow-cyan-600/20"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Open Full Verification Dossier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MetricRow: React.FC<{ label: string; score: number }> = ({ label, score }) => {
  return (
    <div className="space-y-1 font-mono">
      <div className="flex justify-between text-[10px]">
        <span className="text-gray-400 truncate">{label}</span>
        <span className="text-gray-200 font-bold">{score}%</span>
      </div>
      <div className="h-1 w-full rounded-full bg-gray-800 overflow-hidden">
        <div
          className={`h-full rounded-full ${
            score >= 75 ? 'bg-emerald-400' : score >= 50 ? 'bg-amber-400' : 'bg-red-400'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
};

