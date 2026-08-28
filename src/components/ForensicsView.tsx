/**
 * Interactive Visual Forensics Suite
 * Error Level Analysis (ELA), Noise Map, Sobel Edge Gradient, RGB Histogram, and Video Frame Inspector
 */

import React, { useState } from 'react';
import { 
  Layers, 
  Cpu, 
  Sliders, 
  Eye, 
  AlertTriangle, 
  CheckCircle2, 
  BarChart2, 
  Maximize2, 
  Film,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { ManipulationAnalysisResult, UploadedMedia } from '../types/forensics';

interface ForensicsViewProps {
  manipulation: ManipulationAnalysisResult | null;
  media: UploadedMedia | null;
  onRecomputeEla?: (quality: number, multiplier: number) => void;
}

export const ForensicsView: React.FC<ForensicsViewProps> = ({
  manipulation,
  media,
  onRecomputeEla,
}) => {
  const [activeForensicTab, setActiveForensicTab] = useState<'ela' | 'noise' | 'edge' | 'color' | 'synthetic' | 'video'>('ela');
  const [elaQuality, setElaQuality] = useState(0.75);
  const [elaMultiplier, setElaMultiplier] = useState(20);
  const [viewMode, setViewMode] = useState<'split' | 'processed' | 'original'>('split');
  const [selectedVideoFrame, setSelectedVideoFrame] = useState<number>(0);

  if (!manipulation) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center">
        <Cpu className="h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-sm font-bold text-slate-300">No Forensic Analysis Generated</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Execute the Manipulation & Synthetic Content module from the Dashboard to generate visual forensic maps.
        </p>
      </div>
    );
  }

  const isVideo = media?.mediaType === 'video';

  return (
    <div className="space-y-6">
      {/* Forensic Suite Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Visual Forensics & Signal Integrity
            <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
              Deterministic In-Browser Math
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Error Level Analysis (ELA), high-pass noise variance, Sobel spatial edge gradients, and frequency heuristics.
          </p>
        </div>

        {/* Forensic Method Sub-Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'ela' as const, label: 'Error Level (ELA)' },
            { id: 'noise' as const, label: 'Noise Variance' },
            { id: 'edge' as const, label: 'Sobel Edges' },
            { id: 'color' as const, label: 'Color Histogram' },
            { id: 'synthetic' as const, label: 'AI Heuristics' },
            ...(isVideo ? [{ id: 'video' as const, label: 'Video Frames' }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveForensicTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeForensicTab === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm shadow-cyan-500/20'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Error Level Analysis (ELA) Tab */}
      {activeForensicTab === 'ela' && manipulation.ela && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Visual Canvas Viewer */}
            <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" />
                  ELA Recompression Canvas
                </span>

                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setViewMode('original')}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      viewMode === 'original' ? 'bg-slate-800 text-white' : 'text-slate-400'
                    }`}
                  >
                    Original
                  </button>
                  <button
                    onClick={() => setViewMode('split')}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      viewMode === 'split' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
                    }`}
                  >
                    Side-by-Side
                  </button>
                  <button
                    onClick={() => setViewMode('processed')}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      viewMode === 'processed' ? 'bg-slate-800 text-white' : 'text-slate-400'
                    }`}
                  >
                    ELA Map
                  </button>
                </div>
              </div>

              {/* Render Image Display */}
              <div className="min-h-[320px] max-h-[460px] overflow-hidden rounded-lg border border-slate-800/80 bg-slate-900/50 flex items-center justify-center p-2">
                {viewMode === 'split' ? (
                  <div className="grid grid-cols-2 gap-2 w-full h-full">
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-mono text-slate-400 mb-1">ORIGINAL SOURCE</span>
                      <img
                        src={media?.previewUrl}
                        alt="Original"
                        className="max-h-[380px] w-full object-contain rounded border border-slate-800"
                      />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-mono text-cyan-400 mb-1">AMPLIFIED ELA DELTA</span>
                      <img
                        src={manipulation.ela.elaDataUrl}
                        alt="ELA Output"
                        className="max-h-[380px] w-full object-contain rounded border border-cyan-500/30"
                      />
                    </div>
                  </div>
                ) : viewMode === 'original' ? (
                  <img
                    src={media?.previewUrl}
                    alt="Original Source"
                    className="max-h-[400px] object-contain rounded"
                  />
                ) : (
                  <img
                    src={manipulation.ela.elaDataUrl}
                    alt="ELA Map"
                    className="max-h-[400px] object-contain rounded"
                  />
                )}
              </div>

              {/* Controls: Quality & Multiplier */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono text-[11px]">Quality ({Math.round(elaQuality * 100)}%):</span>
                    <input
                      type="range"
                      min="0.5"
                      max="0.95"
                      step="0.05"
                      value={elaQuality}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setElaQuality(val);
                        onRecomputeEla?.(val, elaMultiplier);
                      }}
                      className="w-24 accent-cyan-400"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono text-[11px]">Multiplier ({elaMultiplier}x):</span>
                    <input
                      type="range"
                      min="5"
                      max="40"
                      step="5"
                      value={elaMultiplier}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setElaMultiplier(val);
                        onRecomputeEla?.(elaQuality, val);
                      }}
                      className="w-24 accent-cyan-400"
                    />
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-500">
                  Resaved via Canvas JPEG Quantizer
                </div>
              </div>
            </div>

            {/* ELA Stats & Interpretation Sidebar */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
                  ELA Diagnostic Metrics
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Average Pixel Error:</span>
                    <span className="font-bold text-slate-200">{manipulation.ela.averageError}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Max Local Error:</span>
                    <span className="font-bold text-slate-200">{manipulation.ela.maxError}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Error Variance:</span>
                    <span className="font-bold text-slate-200">{manipulation.ela.errorVariance}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Hotspot Anomalies:</span>
                    <span
                      className={`font-bold ${
                        manipulation.ela.hotspotsDetected ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {manipulation.ela.hotspotsDetected ? 'DETECTED' : 'NONE DETECTED'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-400">Composite Anomaly Score:</span>
                    <span
                      className={`font-bold ${
                        manipulation.ela.anomalyScore > 60
                          ? 'text-red-400'
                          : manipulation.ela.anomalyScore > 30
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {manipulation.ela.anomalyScore}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Interpretation Note */}
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400 leading-relaxed">
                <p className="font-semibold text-slate-300 mb-1">Forensic Meaning:</p>
                In an authentic single-generation image, all areas should degrade at similar error levels. Bright localized patches (hotspots) indicate elements modified or spliced at different JPEG compression generations.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. High-Pass Noise Variance Tab */}
      {activeForensicTab === 'noise' && manipulation.noise && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-cyan-400">
                Laplacian High-Pass Sensor Noise Map
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Isolated 3x3 Spatial Convolution
              </span>
            </div>
            <div className="min-h-[320px] max-h-[460px] overflow-hidden rounded-lg border border-slate-800 flex items-center justify-center p-2">
              <img
                src={manipulation.noise.noiseMapUrl}
                alt="Noise Map"
                className="max-h-[400px] object-contain rounded"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Noise Distribution Metrics
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Global Noise Level:</span>
                <span className="font-bold text-slate-200">{manipulation.noise.globalNoiseLevel}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Noise Spatial Uniformity:</span>
                <span className="font-bold text-emerald-400">{manipulation.noise.noiseUniformityScore}%</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Anomalous Partitions:</span>
                <span
                  className={`font-bold ${
                    manipulation.noise.isInconsistent ? 'text-red-400' : 'text-slate-200'
                  }`}
                >
                  {manipulation.noise.anomalousRegionsCount} regions
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400 leading-relaxed">
              <p className="font-semibold text-slate-300 mb-1">Noise Consistency:</p>
              Natural optical sensors imprint a consistent physical grain across the frame. Severe drops in noise indicate selective smoothing, AI generative inpainting, or composite pasting.
            </div>
          </div>
        </div>
      )}

      {/* 3. Sobel Edge Gradient Tab */}
      {activeForensicTab === 'edge' && manipulation.edge && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-emerald-400">
                Sobel Gradient Vector Heatmap
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Boundary Discontinuity Inspector
              </span>
            </div>
            <div className="min-h-[320px] max-h-[460px] overflow-hidden rounded-lg border border-slate-800 flex items-center justify-center p-2">
              <img
                src={manipulation.edge.edgeMapUrl}
                alt="Edge Gradient"
                className="max-h-[400px] object-contain rounded"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Edge Boundary Metrics
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Edge Gradient Score:</span>
                <span className="font-bold text-emerald-400">{manipulation.edge.edgeDiscontinuityScore}%</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Abrupt Seam Transitions:</span>
                <span
                  className={`font-bold ${
                    manipulation.edge.sharpTransitionsDetected ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {manipulation.edge.sharpTransitionsDetected ? 'POSSIBLE CUT-SEAMS' : 'NATURAL TRANSITIONS'}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400 leading-relaxed">
              <p className="font-semibold text-slate-300 mb-1">Edge Analysis:</p>
              Measures spatial derivative sharpness. Cloned objects or hard mask cutouts exhibit distinct, unnatural gradient spikes compared to optical depth-of-field blur.
            </div>
          </div>
        </div>
      )}

      {/* 4. Color & Luminance Histogram */}
      {activeForensicTab === 'color' && manipulation.color && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200">
                RGB & Luminance Spectral Histogram
              </h3>
              <p className="text-xs text-slate-400">
                256-bin channel distribution analyzing highlight/shadow clipping and chrominance quantization.
              </p>
            </div>

            <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs text-cyan-400">
              {manipulation.color.colorSpace}
            </span>
          </div>

          {/* Simple Visual SVG Curves */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="h-48 w-full flex items-end gap-1 relative overflow-hidden">
              {/* Render RGB Channels overlay */}
              <svg className="w-full h-full" viewBox="0 0 256 100" preserveAspectRatio="none">
                {/* Luminance Area */}
                <path
                  d={generateSvgPath(manipulation.color.histogram.l)}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
                {/* Red */}
                <path
                  d={generateSvgPath(manipulation.color.histogram.r)}
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="1.2"
                  opacity="0.8"
                />
                {/* Green */}
                <path
                  d={generateSvgPath(manipulation.color.histogram.g)}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.2"
                  opacity="0.8"
                />
                {/* Blue */}
                <path
                  d={generateSvgPath(manipulation.color.histogram.b)}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.2"
                  opacity="0.8"
                />
              </svg>
            </div>

            <div className="mt-3 flex items-center justify-center gap-6 text-xs font-mono">
              <span className="flex items-center gap-1 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-400" /> Luminance
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Red Channel
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Green Channel
              </span>
              <span className="flex items-center gap-1 text-cyan-400">
                <span className="h-2 w-2 rounded-full bg-cyan-400" /> Blue Channel
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">Channel Extreme Clipping Ratio:</span>
              <p className="text-sm font-bold text-slate-200 mt-1">
                {(manipulation.color.channelClippingRatio * 100).toFixed(2)}% of pixels
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <span className="text-slate-400">Chrominance Distribution Score:</span>
              <p className="text-sm font-bold text-cyan-400 mt-1">
                {manipulation.color.chrominanceAnomalyScore}% Normal Gamut
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. AI Heuristic Indicators Breakdown */}
      {activeForensicTab === 'synthetic' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200">
                AI & Synthetic Content Signals (Transparent Heuristics)
              </h3>
              <p className="text-xs text-slate-400">
                Deterministic mathematical scoring across observable frequency, noise, and header signals.
              </p>
            </div>
            <span className="rounded bg-purple-500/10 border border-purple-500/30 px-3 py-1 font-mono text-xs font-bold text-purple-300">
              Verdict: {manipulation.synthetic.verdict}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {manipulation.synthetic.indicators.map((ind) => (
              <div
                key={ind.id}
                className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 truncate">{ind.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[10px] font-mono font-medium uppercase ${
                      ind.severity === 'clean'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : ind.severity === 'high'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}
                  >
                    {ind.severity}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {ind.description}
                </p>
                <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/60">
                  Technique: {ind.technique}
                </div>
              </div>
            ))}
          </div>

          {/* Limitations disclaimer */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400 space-y-1">
            <p className="font-semibold text-slate-300">Scientific Limitations & Disclaimer:</p>
            <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-slate-400">
              {manipulation.synthetic.limitations.map((lim, idx) => (
                <li key={idx}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 6. Video Frames Tab */}
      {activeForensicTab === 'video' && manipulation.videoAnalysis && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-200">
              Video Inter-Frame Temporal Inspection
            </h3>
            <p className="text-xs text-slate-400">
              Representative keyframes sampled across duration ({manipulation.videoAnalysis.duration}s).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {manipulation.videoAnalysis.framesAnalyzed.map((frame, idx) => (
              <button
                key={frame.frameIndex}
                onClick={() => setSelectedVideoFrame(idx)}
                className={`flex flex-col items-center rounded-lg border p-2 text-left transition-all ${
                  selectedVideoFrame === idx
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-sm shadow-cyan-500/20'
                    : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                }`}
              >
                <img
                  src={frame.thumbnailUrl}
                  alt={`Frame ${frame.frameIndex}`}
                  className="h-20 w-full object-cover rounded border border-slate-800 mb-2"
                />
                <span className="text-[11px] font-mono font-bold text-slate-200">
                  Frame #{frame.frameIndex} ({frame.timestamp}s)
                </span>
                <span className="text-[10px] font-mono text-cyan-400">
                  ELA: {frame.elaScore}%
                </span>
              </button>
            ))}
          </div>

          {/* Selected frame inspect box */}
          {manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame] && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col md:flex-row items-center gap-4">
              <img
                src={manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame].thumbnailUrl}
                alt="Selected Frame"
                className="max-h-48 rounded border border-slate-800"
              />
              <div className="space-y-2 font-mono text-xs text-slate-300">
                <p>Selected Frame Index: #{selectedVideoFrame + 1}</p>
                <p>Timestamp: {manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame].timestamp} seconds</p>
                <p>Frame ELA Uniformity: {manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame].elaScore}%</p>
                <p>Noise Floor Variance: {manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame].noiseVariance}</p>
                <p>Inter-Frame Compression Delta: {manipulation.videoAnalysis.framesAnalyzed[selectedVideoFrame].compressionInconsistency}%</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function generateSvgPath(bins: number[]): string {
  const max = Math.max(...bins, 1);
  return bins
    .map((val, i) => {
      const x = i;
      const y = 100 - (val / max) * 90;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`;
    })
    .join(' ');
}
