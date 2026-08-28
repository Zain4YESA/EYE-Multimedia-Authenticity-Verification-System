/**
 * Perceptual Hashing & Public Open Source Lookup
 * SHA-256, aHash, dHash, pHash (DCT), Reference Image Comparator, and Wikimedia / Openverse Open Index Search
 */

import React, { useState } from 'react';
import { 
  Search, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  FileSearch, 
  AlertCircle, 
  Grid, 
  GitCompare, 
  UploadCloud 
} from 'lucide-react';
import { SourceLookupResult, UploadedMedia } from '../types/forensics';
import { calculateHammingDistance } from '../utils/formatters';
import { generatePHash } from '../hashing/cryptoHash';

interface SourceLookupViewProps {
  sourceResult: SourceLookupResult | null;
  media: UploadedMedia | null;
}

export const SourceLookupView: React.FC<SourceLookupViewProps> = ({
  sourceResult,
  media,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [compareImage, setCompareImage] = useState<{ url: string; name: string; pHash: string; binary: string } | null>(null);
  const [hammingResult, setHammingResult] = useState<{ distance: number; similarityPercent: number } | null>(null);

  if (!sourceResult) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center">
        <Search className="h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-sm font-bold text-slate-300">No Hash / Source Lookup Generated</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Run the Perceptual Hash & Source Lookup module from the Dashboard.
        </p>
      </div>
    );
  }

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCompareFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const pHashRes = generatePHash(img);
      setCompareImage({
        url,
        name: file.name,
        pHash: pHashRes.hex,
        binary: pHashRes.binary,
      });

      // Calculate distance against current media pHash
      const dist = calculateHammingDistance(sourceResult.hashes.pHashBinary, pHashRes.binary);
      const sim = Math.max(0, Math.round(((64 - dist) / 64) * 100));
      setHammingResult({ distance: dist, similarityPercent: sim });
    };
    img.src = url;
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          Perceptual Hashing & Open Source Search
          <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
            Cryptographic Fingerprints
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Deterministic 64-bit spatial and frequency domain perceptual hashes invariant to minor compression and re-encoding.
        </p>
      </div>

      {/* Hashes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* SHA-256 and Perceptual Hashes Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Computed Cryptographic & Perceptual Hashes
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {/* SHA-256 */}
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                <span>SHA-256 (Bit-for-Bit Exact Hash)</span>
                <button
                  onClick={() => handleCopy(sourceResult.hashes.sha256, 'sha256')}
                  className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300"
                >
                  {copiedKey === 'sha256' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'sha256' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="font-mono text-xs text-slate-200 break-all select-all">
                {sourceResult.hashes.sha256}
              </p>
            </div>

            {/* pHash */}
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                <span>pHash (Discrete Cosine Transform Perceptual)</span>
                <button
                  onClick={() => handleCopy(sourceResult.hashes.pHash, 'phash')}
                  className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300"
                >
                  {copiedKey === 'phash' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'phash' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="font-mono text-xs text-cyan-300 font-bold tracking-wider select-all">
                {sourceResult.hashes.pHash}
              </p>
            </div>

            {/* aHash & dHash */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                <div className="flex items-center justify-between text-slate-400 text-[10px] mb-0.5">
                  <span>aHash (Average)</span>
                  <button
                    onClick={() => handleCopy(sourceResult.hashes.aHash, 'ahash')}
                    className="text-cyan-400"
                  >
                    {copiedKey === 'ahash' ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                  </button>
                </div>
                <p className="font-mono text-[11px] text-slate-200">{sourceResult.hashes.aHash}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                <div className="flex items-center justify-between text-slate-400 text-[10px] mb-0.5">
                  <span>dHash (Gradient Diff)</span>
                  <button
                    onClick={() => handleCopy(sourceResult.hashes.dHash, 'dhash')}
                    className="text-cyan-400"
                  >
                    {copiedKey === 'dhash' ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                  </button>
                </div>
                <p className="font-mono text-[11px] text-slate-200">{sourceResult.hashes.dHash}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 8x8 Visual Hash Matrix */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Grid className="h-3.5 w-3.5 text-cyan-400" />
                <span>64-Bit Perceptual Hash Binary Matrix</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-500">8×8 DCT Spatial Map</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Visual bit pattern representation of perceptual DCT coefficients. Light cells correspond to 1, dark cells to 0.
            </p>

            <div className="flex justify-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="grid grid-cols-8 gap-1 p-2 bg-slate-900 rounded-lg border border-slate-800">
                {sourceResult.hashes.pHashBinary.split('').map((bit, idx) => (
                  <div
                    key={idx}
                    title={`Bit ${idx}: ${bit}`}
                    className={`h-5 w-5 rounded-sm transition-all ${
                      bit === '1'
                        ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]'
                        : 'bg-slate-950 border border-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-500 text-center mt-3">
            Matching images retain similar binary grid bit-weights even after resizing and compression.
          </div>
        </div>
      </div>

      {/* Local Reference Comparison Engine */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Local Image Similarity Comparator (Hamming Distance)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Compare Against Secondary Local File
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Upload any second reference image from your device to perform a zero-latency client-side Hamming distance comparison against the primary image.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Dropzone for secondary image */}
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/70 p-4 text-center cursor-pointer hover:border-cyan-500/50 hover:bg-slate-950 transition-all">
            <input type="file" accept="image/*" onChange={handleCompareFile} className="hidden" />
            <UploadCloud className="h-6 w-6 text-slate-500 mb-1" />
            <span className="text-xs font-medium text-slate-300">
              {compareImage ? `Loaded: ${compareImage.name}` : 'Select Reference Image to Compare'}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">Calculates bit distance in-browser</span>
          </label>

          {/* Results Box */}
          {hammingResult ? (
            <div className="rounded-xl border border-cyan-500/30 bg-slate-950 p-4 space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Hamming Bit Distance:</span>
                <span className="font-bold text-slate-100">{hammingResult.distance} / 64 bits</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Perceptual Similarity:</span>
                <span className="font-bold text-cyan-400 text-sm">{hammingResult.similarityPercent}%</span>
              </div>
              <div className="pt-2 border-t border-slate-800 text-[11px]">
                {hammingResult.distance === 0 ? (
                  <span className="text-emerald-400 font-bold">✓ Bit-identical perceptual match (0 distance)</span>
                ) : hammingResult.distance <= 5 ? (
                  <span className="text-emerald-400 font-bold">✓ Near-duplicate / minor compression variation</span>
                ) : hammingResult.distance <= 12 ? (
                  <span className="text-amber-400 font-bold">⚠ Moderately similar visual structure</span>
                ) : (
                  <span className="text-slate-400">✕ Distinct images (high bit divergence)</span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center text-xs text-slate-500">
              Select a secondary file above to view live Hamming difference.
            </div>
          )}
        </div>
      </div>

      {/* Public Source Open Index Matches */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSearch className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Publicly Indexed Open Media Matches
            </h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-400">
            Openverse & Wikimedia Public Commons
          </span>
        </div>

        {sourceResult.publicMatches.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sourceResult.publicMatches.map((m, idx) => (
              <a
                key={idx}
                href={m.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3 hover:border-cyan-500/40 hover:bg-slate-900 transition-all group"
              >
                {m.thumbnail && (
                  <img
                    src={m.thumbnail}
                    alt={m.title}
                    className="h-12 w-12 rounded object-cover border border-slate-800 shrink-0"
                  />
                )}
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-200 truncate group-hover:text-cyan-300 transition-colors">
                      {m.title}
                    </span>
                    <ExternalLink className="h-3 w-3 text-slate-500 shrink-0 group-hover:text-cyan-400" />
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{m.sourceName}</p>
                  <span className="inline-block rounded bg-slate-800/80 px-1.5 py-0.2 text-[9px] font-mono text-slate-400">
                    {m.license || 'Open License'}
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 text-center text-xs text-slate-400">
            No direct public indexed matches found in open repositories under keywords &quot;
            {sourceResult.queryTerms.join(', ') || 'generic'}
            &quot;.
          </div>
        )}

        {/* Mandatory Transparency Disclaimer */}
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400 leading-relaxed">
          <p className="font-semibold text-slate-300 mb-0.5">Search Architecture Disclaimer:</p>
          {sourceResult.disclaimer}
        </div>
      </div>
    </div>
  );
};
