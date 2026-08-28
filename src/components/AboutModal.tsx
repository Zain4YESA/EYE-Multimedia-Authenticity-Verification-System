/**
 * Forensic Methodology, Architecture, and Open-Source Compliance Modal
 */

import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Cpu, 
  FileText, 
  Layers, 
  Search, 
  MapPin, 
  Lock, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative my-8 w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/60 text-cyan-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Methodology & System Architecture
              </h2>
              <p className="text-xs text-slate-400">
                100% Free, Open-Source, Client-Side Forensic Engineering
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 100% Open Source & Zero Cost Manifesto */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <Lock className="h-4 w-4" />
            <span>Zero-Cost & 100% Client-Side Architectural Guarantee</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            This application is engineered strictly to utilize free, open-source resources and native Web APIs (Canvas API, Web Crypto API, IndexedDB, and Leaflet OpenStreetMap). It operates <strong className="text-emerald-300">without paid API keys, without cloud backend dependencies, and without commercial subscriptions</strong>.
          </p>
        </div>

        {/* 4 Core Verification Pillars */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Forensic Pillar Mathematical Specifications
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                <FileText className="h-4 w-4" />
                <span>1. Metadata Extraction</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extracts standard EXIF 2.3, IPTC Core, and Adobe XMP tables using zero-network byte stream parsing. Scans for camera make/model, lens profiles, exposure parameters, timestamp discrepancies, and software editing signatures (e.g., Photoshop, GIMP, Stable Diffusion metadata headers).
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                <Layers className="h-4 w-4" />
                <span>2. Visual Forensics & ELA</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong>Error Level Analysis (ELA):</strong> Re-compresses the image at a known quantization matrix and computes the absolute amplified error delta (|Original - Recompressed| × Multiplier). Spliced elements stand out as high-error hotspots.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                <Search className="h-4 w-4" />
                <span>3. Perceptual Hashing & Open Search</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Computes cryptographic SHA-256 for exact bit matching, alongside aHash, dHash, and 64-bit DCT pHash. Evaluates Hamming distance bit invariance. Queries open indexed media from Wikimedia Commons and Openverse.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                <MapPin className="h-4 w-4" />
                <span>4. Geolocation & Spatial Metadata</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Parses embedded GPS coordinates (Degrees, Minutes, Seconds) and renders positional markers on interactive OpenStreetMap tiles. Missing GPS tags are contextualized as standard social media stripping rather than manipulation.
              </p>
            </div>
          </div>
        </div>

        {/* Scientific Limitations & Probabilistic Disclaimer */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-2 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-slate-300 font-bold">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>Forensic Disclaimer & Scientific Limitations</span>
          </div>
          <p className="leading-relaxed">
            No algorithmic tool can provide 100% mathematical certainty of image origin or tampering. Results must be interpreted in conjunction with context, chain of custody, and complementary forensic methodologies. The probabilistic scores and verdicts (&quot;Likely Authentic&quot;, &quot;Potentially Manipulated&quot;, &quot;Inconclusive&quot;) reflect aggregated signal weights.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 text-xs font-bold transition-colors"
          >
            Close Methodology Guide
          </button>
        </div>
      </div>
    </div>
  );
};
