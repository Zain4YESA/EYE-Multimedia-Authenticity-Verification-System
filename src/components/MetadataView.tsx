/**
 * Metadata Deep-Dive Inspector
 * Categorized EXIF, IPTC, XMP, Camera, Optics and Suspicious Header Inspector
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  AlertTriangle, 
  Download, 
  Camera, 
  Sliders, 
  Cpu, 
  MapPin, 
  Code2, 
  CheckCircle2,
  Filter
} from 'lucide-react';
import { MetadataAnalysisResult, MetadataField } from '../types/forensics';
import { exportMetadataAsCsv } from '../reports/reportGenerator';

interface MetadataViewProps {
  metadata: MetadataAnalysisResult | null;
  fileName: string;
}

export const MetadataView: React.FC<MetadataViewProps> = ({ metadata, fileName }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  if (!metadata) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center">
        <FileText className="h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-sm font-bold text-slate-300">No Metadata Analysis Available</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Please upload a media file and execute the Metadata Extraction module from the Dashboard.
        </p>
      </div>
    );
  }

  const categories: { id: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'all', label: 'All Tags', icon: Filter },
    { id: 'file', label: 'File & Stream', icon: FileText },
    { id: 'camera', label: 'Camera Hardware', icon: Camera },
    { id: 'exposure', label: 'Exposure & Optics', icon: Sliders },
    { id: 'software', label: 'Software & Pipeline', icon: Cpu },
    { id: 'gps', label: 'GPS Geolocation', icon: MapPin },
    { id: 'xmp', label: 'XMP Packet', icon: Code2 },
    { id: 'iptc', label: 'IPTC Editorial', icon: FileText },
  ];

  const filteredFields = metadata.fields.filter((f) => {
    const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      f.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.key.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleExportCsv = () => {
    exportMetadataAsCsv({
      id: `META-${Date.now()}`,
      timestamp: new Date().toISOString(),
      fileName,
      fileSize: 0,
      fileType: '',
      mediaType: 'image',
      previewUrl: '',
      metadataAnalysis: metadata,
      scores: {
        overall: 0,
        metadataConsistency: 0,
        manipulationIntegrity: 0,
        syntheticIntegrity: 0,
        sourceConsistency: 0,
        geolocationConsistency: null,
      },
      verdict: 'Inconclusive',
      verdictConfidence: 0,
      summary: '',
      allIndicators: [],
      warnings: [],
      limitations: [],
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Score and Findings */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Metadata & Header Deep-Dive
              <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
                {metadata.fields.length} Tag Entries
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspecting standard EXIF 2.3, IPTC Core, Adobe XMP, and container header tables.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Suspicious Findings Alerts */}
        {metadata.suspiciousFindings.length > 0 ? (
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-amber-400 mb-1.5">
              <AlertTriangle className="h-4 w-4" />
              <span>Suspicious Header Findings Detected ({metadata.suspiciousFindings.length})</span>
            </div>
            <ul className="space-y-1 text-amber-300/90 pl-6 list-disc">
              {metadata.suspiciousFindings.map((finding, i) => (
                <li key={i}>{finding}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>No anomalous editing fingerprints or header conflicts identified.</span>
          </div>
        )}
      </div>

      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {categories.map((c) => {
            const Icon = c.icon;
            const isActive = activeCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search tags & values..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Metadata Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-2.5 px-4">Tag Label</th>
                <th className="py-2.5 px-4">Internal Key</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Value</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredFields.length > 0 ? (
                filteredFields.map((field) => (
                  <tr
                    key={field.key}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      field.isSuspicious ? 'bg-red-950/20' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-slate-200 whitespace-nowrap">
                      {field.label}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {field.key}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="rounded bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                        {field.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-300 break-all max-w-md">
                      {field.value}
                      {field.suspicionReason && (
                        <div className="text-[10px] text-red-400 mt-0.5 font-sans">
                          ⚠ {field.suspicionReason}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {field.isSuspicious ? (
                        <span className="rounded bg-red-500/10 border border-red-500/30 px-2 py-0.5 font-mono text-[10px] text-red-400">
                          SUSPICIOUS
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                          CLEAN
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No metadata tags match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
