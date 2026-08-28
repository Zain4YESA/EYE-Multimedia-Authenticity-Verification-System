/**
 * Forensic System Navigation Bar
 * Professional cybersecurity dashboard header with status monitors
 */

import React from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  FileText, 
  Layers, 
  Search, 
  MapPin, 
  BarChart3, 
  History, 
  Info, 
  Trash2, 
  Lock,
  Workflow
} from 'lucide-react';
import { ActiveTab, UploadedMedia } from '../types/forensics';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  media: UploadedMedia | null;
  onClearMedia: () => void;
  onOpenAbout: () => void;
  onClearAllData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  media,
  onClearMedia,
  onOpenAbout,
  onClearAllData,
}) => {
  const navItems: { id: ActiveTab; label: string; code: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Pipeline', code: 'DB', icon: Workflow },
    { id: 'analysis', label: 'Analysis', code: 'AN', icon: Cpu },
    { id: 'metadata', label: 'Metadata', code: 'MT', icon: FileText },
    { id: 'forensics', label: 'Forensics', code: 'FR', icon: Layers },
    { id: 'sourcelookup', label: 'Reverse Search', code: 'SL', icon: Search },
    { id: 'geolocation', label: 'Geolocation', code: 'GL', icon: MapPin },
    { id: 'reports', label: 'Dossier', code: 'RP', icon: BarChart3 },
    { id: 'history', label: 'Audit Log', code: 'AU', icon: History },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1f2937] bg-[#0a0a0a] backdrop-blur-md">
      {/* Top Banner: Status & Privacy */}
      <div className="border-b border-[#1f2937]/80 bg-[#050505] px-4 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-400 font-medium tracking-tight">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              SYSTEM ACTIVE
            </span>
            <span className="hidden text-gray-700 sm:inline">|</span>
            <span className="hidden items-center gap-1 text-[11px] text-gray-400 sm:flex font-mono">
              <Lock className="h-3 w-3 text-emerald-400" />
              100% Client-Side In-Browser Processing (Zero Data Upload)
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] text-gray-500 hidden md:inline uppercase tracking-wider">
              Zero API Keys • Free Open-Source Architecture
            </span>
            <button
              onClick={onClearAllData}
              title="Clear all stored reports and analysis history"
              className="flex items-center gap-1 text-[10px] font-mono text-gray-400 hover:text-red-400 transition-colors uppercase tracking-wider"
            >
              <Trash2 className="h-3 w-3" />
              <span className="hidden sm:inline">Purge Local Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div 
            onClick={() => setActiveTab('dashboard')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Diamond emblem matching Professional Polish theme */}
            <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:bg-cyan-400 transition-all">
              <div className="w-4 h-4 border-2 border-white rotate-45" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-widest text-white uppercase flex items-center gap-2">
                Multimedia Authenticity Verification
                <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-mono font-medium text-cyan-400 border border-cyan-500/30">
                  v4.0.2
                </span>
              </h1>
              <p className="text-[10px] text-cyan-400 font-mono uppercase tracking-tighter">
                Forensic Analysis Engine v4.0.2 // Client-Side Processing
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls & System Status */}
        <div className="flex items-center gap-4">
          {media && (
            <div className="hidden lg:flex items-center gap-2 rounded border border-[#1f2937] bg-[#0f0f0f] px-2.5 py-1 text-xs text-gray-300 font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] truncate max-w-[150px] text-gray-200">
                {media.name}
              </span>
              <button
                onClick={onClearMedia}
                className="text-gray-500 hover:text-red-400 text-[10px] ml-1 uppercase"
                title="Unload current media file"
              >
                [unload]
              </button>
            </div>
          )}

          {/* HUD System Status indicator */}
          <div className="hidden sm:flex items-center gap-3 pl-2 border-l border-[#1f2937]">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">System Status</span>
              <span className="text-[11px] text-green-400 font-mono font-bold tracking-tight">ONLINE / SECURE</span>
            </div>
            <div className="w-8 h-8 rounded-full border border-gray-800 flex items-center justify-center bg-[#111]">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </div>
          </div>

          <button
            onClick={onOpenAbout}
            className="flex items-center gap-1.5 rounded border border-[#1f2937] bg-[#0f0f0f] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-300 hover:border-cyan-500/50 hover:bg-[#151515] hover:text-white transition-all"
          >
            <Info className="h-3.5 w-3.5 text-cyan-400" />
            <span>Methodology</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="border-t border-[#1f2937] bg-[#080808] px-4 overflow-x-auto">
        <div className="mx-auto flex max-w-7xl gap-1.5 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[11px] font-mono rounded transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                    : 'text-gray-400 hover:bg-[#111111] hover:text-gray-200 border border-transparent'
                }`}
              >
                <div className={`w-5 h-5 border flex items-center justify-center text-[9px] font-mono rounded-xs ${
                  isActive ? 'border-cyan-400 text-cyan-300 bg-cyan-950/40' : 'border-gray-700 text-gray-500'
                }`}>
                  {item.code}
                </div>
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-cyan-400' : 'text-gray-500'}`} />
                <span className="font-sans font-medium uppercase tracking-wider text-[11px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};

