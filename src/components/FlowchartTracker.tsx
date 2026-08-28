/**
 * Flowchart Workflow Visualizer Component
 * Direct implementation of the system's operational specification flowchart
 */

import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  FileUp, 
  FileSearch, 
  Cpu, 
  Search, 
  MapPin, 
  FileCheck2 
} from 'lucide-react';
import { ActiveTab, AnalysisStatus, UploadedMedia } from '../types/forensics';

interface FlowchartTrackerProps {
  media: UploadedMedia | null;
  metadataStatus: AnalysisStatus;
  manipulationStatus: AnalysisStatus;
  sourceStatus: AnalysisStatus;
  geoStatus: AnalysisStatus;
  reportReady: boolean;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const FlowchartTracker: React.FC<FlowchartTrackerProps> = ({
  media,
  metadataStatus,
  manipulationStatus,
  sourceStatus,
  geoStatus,
  reportReady,
  onNavigateTab,
}) => {
  const steps = [
    {
      id: 'upload',
      num: '01',
      name: 'Media Ingestion',
      desc: media ? `${media.mediaType.toUpperCase()}: ${media.name.substring(0, 14)}...` : 'Drop Image / Video spec',
      icon: FileUp,
      status: media ? 'completed' : 'active',
      tab: 'dashboard' as ActiveTab,
    },
    {
      id: 'metadata',
      num: '02',
      name: 'Metadata',
      desc: 'EXIF, XMP, and IPTC camera specs & timestamps',
      icon: FileSearch,
      status: metadataStatus,
      tab: 'metadata' as ActiveTab,
    },
    {
      id: 'manipulation',
      num: '03',
      name: 'Forensics',
      desc: 'ELA & noise pattern inspection for artifacts',
      icon: Cpu,
      status: manipulationStatus,
      tab: 'forensics' as ActiveTab,
    },
    {
      id: 'source',
      num: '04',
      name: 'Reverse Search',
      desc: 'Cross-referencing perceptual hashes against open CC',
      icon: Search,
      status: sourceStatus,
      tab: 'sourcelookup' as ActiveTab,
    },
    {
      id: 'geo',
      num: '05',
      name: 'Geolocation',
      desc: 'GPS coordinates and elevation verification',
      icon: MapPin,
      status: geoStatus,
      tab: 'geolocation' as ActiveTab,
    },
    {
      id: 'report',
      num: '06',
      name: 'Final Report',
      desc: 'Confidence calculation and PDF dossier compilation',
      icon: FileCheck2,
      status: reportReady ? 'completed' : 'idle',
      tab: 'reports' as ActiveTab,
    },
  ];

  return (
    <div className="rounded-lg border border-[#1f2937] bg-[#0a0a0a] p-4 shadow-lg shadow-black/40">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5 pb-2 border-b border-[#1f2937]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Forensic Workflow Pipeline // Execution Queue
          </h3>
        </div>
        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tight">
          Sequential Client-Side Execution Engine
        </span>
      </div>

      {/* Grid of Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {steps.map((step) => {
          const Icon = step.icon;
          const isCompleted = step.status === 'completed';
          const isAnalyzing = step.status === 'analyzing';

          return (
            <div
              key={step.id}
              onClick={() => onNavigateTab(step.tab)}
              className={`group relative flex flex-col justify-between rounded-lg border p-3.5 transition-all cursor-pointer ${
                isCompleted
                  ? 'border-emerald-500/40 bg-[#0c130f] hover:border-emerald-400/60'
                  : isAnalyzing
                  ? 'border-cyan-500/60 bg-[#08151d] ring-1 ring-cyan-500/30'
                  : 'border-[#1f2937] bg-[#0f0f0f] hover:border-gray-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-2.5">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${
                    isCompleted ? 'text-emerald-400' : isAnalyzing ? 'text-cyan-400' : 'text-cyan-500'
                  }`}>
                    {step.num}. {step.name}
                  </span>
                  <div className={`w-2 h-2 rounded-full ${
                    isCompleted ? 'bg-emerald-400' : isAnalyzing ? 'bg-cyan-400 animate-ping' : 'bg-gray-700'
                  }`} />
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed mb-3 line-clamp-2">
                  {step.desc}
                </p>
              </div>

              {/* Progress bar matching theme */}
              <div className="mt-auto space-y-2 pt-2 border-t border-[#1f2937]/60">
                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      isCompleted ? 'w-full bg-emerald-400' : isAnalyzing ? 'w-2/3 bg-cyan-400 animate-pulse' : 'w-0 bg-cyan-500'
                    }`} 
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={`uppercase ${
                    isCompleted ? 'text-emerald-400 font-bold' : isAnalyzing ? 'text-cyan-400 font-bold' : 'text-gray-600'
                  }`}>
                    Queue: {isCompleted ? 'DONE' : isAnalyzing ? 'ACTIVE' : 'IDLE'}
                  </span>
                  <ArrowRight className="h-3 w-3 text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

