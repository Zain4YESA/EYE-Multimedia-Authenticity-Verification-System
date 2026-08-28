/**
 * Multimedia Authenticity Verification System
 * Master Application Coordinator & State Engine
 * 100% Free & Open Source In-Browser Forensic Suite
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { FlowchartTracker } from './components/FlowchartTracker';
import { MediaUploader } from './components/MediaUploader';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { MetadataView } from './components/MetadataView';
import { ForensicsView } from './components/ForensicsView';
import { SourceLookupView } from './components/SourceLookupView';
import { GeolocationView } from './components/GeolocationView';
import { ReportView } from './components/ReportView';
import { HistoryView } from './components/HistoryView';
import { AboutModal } from './components/AboutModal';

import { 
  ActiveTab, 
  AnalysisStatus, 
  UploadedMedia, 
  MetadataAnalysisResult, 
  ManipulationAnalysisResult, 
  SourceLookupResult, 
  GeolocationAnalysisResult, 
  VerificationReport,
  GPSInfo,
  PerceptualHashes
} from './types/forensics';

import { parseMediaMetadata } from './metadata/metadataParser';
import { performELA } from './forensic/ela';
import { analyzeNoisePattern } from './forensic/noiseAnalysis';
import { analyzeEdgeGradients } from './forensic/edgeAnalysis';
import { analyzeColorDistribution } from './forensic/colorAnalysis';
import { detectResampling } from './forensic/resampling';
import { evaluateSyntheticIndicators } from './forensic/synthetic';
import { analyzeVideo } from './forensic/videoForensics';
import { computeAllHashes, generateCryptoSha256 } from './hashing/cryptoHash';
import { lookupPublicSources } from './hashing/sourceSearch';
import { compileVerificationReport } from './reports/reportGenerator';
import { 
  saveReportLocally, 
  getAllReports, 
  deleteReportById, 
  clearAllLocalData 
} from './utils/db';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [media, setMedia] = useState<UploadedMedia | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Pillar execution states
  const [metadataStatus, setMetadataStatus] = useState<AnalysisStatus>('idle');
  const [manipulationStatus, setManipulationStatus] = useState<AnalysisStatus>('idle');
  const [sourceStatus, setSourceStatus] = useState<AnalysisStatus>('idle');
  const [geoStatus, setGeoStatus] = useState<AnalysisStatus>('idle');

  // Pillar results
  const [metadataResult, setMetadataResult] = useState<MetadataAnalysisResult | null>(null);
  const [manipulationResult, setManipulationResult] = useState<ManipulationAnalysisResult | null>(null);
  const [sourceResult, setSourceResult] = useState<SourceLookupResult | null>(null);
  const [geoResult, setGeoResult] = useState<GeolocationAnalysisResult | null>(null);
  const [report, setReport] = useState<VerificationReport | null>(null);

  // Stored reports from IndexedDB
  const [historyReports, setHistoryReports] = useState<VerificationReport[]>([]);

  // Selected modules for pipeline run
  const [selectedModules, setSelectedModules] = useState({
    metadata: true,
    manipulation: true,
    source: true,
    geo: true,
  });

  const isAnalyzingAny = 
    metadataStatus === 'analyzing' ||
    manipulationStatus === 'analyzing' ||
    sourceStatus === 'analyzing' ||
    geoStatus === 'analyzing';

  // Load past reports from IndexedDB on startup
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await getAllReports();
      setHistoryReports(stored);
    } catch (e) {
      console.error('Failed to load report history:', e);
    }
  };

  const handleMediaLoaded = (newMedia: UploadedMedia) => {
    setMedia(newMedia);
    resetAnalysisState();
  };

  const handleClearMedia = () => {
    setMedia(null);
    resetAnalysisState();
  };

  const resetAnalysisState = () => {
    setMetadataStatus('idle');
    setManipulationStatus('idle');
    setSourceStatus('idle');
    setGeoStatus('idle');
    setMetadataResult(null);
    setManipulationResult(null);
    setSourceResult(null);
    setGeoResult(null);
    setReport(null);
  };

  const handleToggleModule = (key: 'metadata' | 'manipulation' | 'source' | 'geo') => {
    setSelectedModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // 1. Metadata Runner
  const runMetadataAnalysis = async (currentMedia: UploadedMedia): Promise<{ metadataResult: MetadataAnalysisResult; gpsInfo: GPSInfo }> => {
    setMetadataStatus('analyzing');
    try {
      const res = await parseMediaMetadata(currentMedia);
      setMetadataResult(res.metadataResult);
      setMetadataStatus('completed');
      return res;
    } catch (e) {
      console.error('Metadata parse error:', e);
      setMetadataStatus('error');
      throw e;
    }
  };

  // 2. Forensics & Manipulation Runner
  const runManipulationAnalysis = async (
    currentMedia: UploadedMedia,
    meta?: MetadataAnalysisResult
  ): Promise<ManipulationAnalysisResult> => {
    setManipulationStatus('analyzing');
    try {
      if (currentMedia.mediaType === 'image') {
        const img = new Image();
        img.src = currentMedia.previewUrl;
        await new Promise((res) => {
          if (img.complete) res(null);
          else img.onload = () => res(null);
        });

        // Run algorithmic forensic suite
        const [ela, noise, edge, color, resampling] = await Promise.all([
          performELA(img, 0.75, 20),
          Promise.resolve(analyzeNoisePattern(img)),
          Promise.resolve(analyzeEdgeGradients(img)),
          Promise.resolve(analyzeColorDistribution(img)),
          Promise.resolve(detectResampling(img)),
        ]);

        const synthetic = evaluateSyntheticIndicators({
          ela,
          noise,
          edge,
          color,
          resampling,
          isMetadataStripped: meta?.isMetadataStripped,
          isSoftwareEdited: meta?.isSoftwareEdited,
          softwareUsed: meta?.softwareUsed,
          hasCameraTags: !!meta?.cameraMake,
        });

        const integrityScore = Math.round(
          ((100 - ela.anomalyScore) * 0.35 +
            noise.noiseUniformityScore * 0.25 +
            edge.edgeDiscontinuityScore * 0.2 +
            color.chrominanceAnomalyScore * 0.2)
        );

        const result: ManipulationAnalysisResult = {
          status: 'completed',
          ela,
          noise,
          edge,
          color,
          resampling,
          synthetic,
          indicators: synthetic.indicators,
          score: Math.max(10, Math.min(98, integrityScore)),
        };

        setManipulationResult(result);
        setManipulationStatus('completed');
        return result;
      } else {
        // Video forensics
        const videoRes = await analyzeVideo(currentMedia.file);

        const synthetic = evaluateSyntheticIndicators({
          isMetadataStripped: meta?.isMetadataStripped,
          isSoftwareEdited: meta?.isSoftwareEdited,
          softwareUsed: meta?.softwareUsed,
          hasCameraTags: !!meta?.cameraMake,
        });

        const result: ManipulationAnalysisResult = {
          status: 'completed',
          synthetic,
          videoAnalysis: videoRes,
          indicators: synthetic.indicators,
          score: Math.max(20, Math.min(95, 100 - videoRes.interFrameInconsistency)),
        };

        setManipulationResult(result);
        setManipulationStatus('completed');
        return result;
      }
    } catch (e) {
      console.error('Manipulation analysis error:', e);
      setManipulationStatus('error');
      throw e;
    }
  };

  // 3. Source Lookup & Hashing Runner
  const runSourceLookup = async (currentMedia: UploadedMedia): Promise<SourceLookupResult> => {
    setSourceStatus('analyzing');
    try {
      let hashes: PerceptualHashes;

      if (currentMedia.mediaType === 'image') {
        const imageElement = new Image();
        imageElement.src = currentMedia.previewUrl;
        await new Promise((res) => {
          if (imageElement.complete) res(null);
          else imageElement.onload = () => res(null);
        });

        hashes = await computeAllHashes(currentMedia.arrayBuffer, imageElement);
      } else {
        const sha256 = await generateCryptoSha256(currentMedia.arrayBuffer);
        hashes = {
          sha256,
          aHash: '0000000000000000',
          dHash: '0000000000000000',
          pHash: '0000000000000000',
          aHashBinary: '0'.repeat(64),
          dHashBinary: '0'.repeat(64),
          pHashBinary: '0'.repeat(64),
        };
      }

      const lookupRes = await lookupPublicSources([currentMedia.name], hashes);
      setSourceResult(lookupRes);
      setSourceStatus('completed');
      return lookupRes;
    } catch (e) {
      console.error('Source lookup error:', e);
      setSourceStatus('error');
      throw e;
    }
  };

  // 4. Geolocation Runner
  const runGeolocationAnalysis = async (
    currentMedia: UploadedMedia,
    extractedGps?: GPSInfo
  ): Promise<GeolocationAnalysisResult> => {
    setGeoStatus('analyzing');
    try {
      const gps: GPSInfo = extractedGps || { hasGps: false };

      const result: GeolocationAnalysisResult = {
        status: 'completed',
        gps,
        lookupAttempted: false,
        score: gps.hasGps ? 100 : 70,
      };

      setGeoResult(result);
      setGeoStatus('completed');
      return result;
    } catch (e) {
      console.error('Geolocation parse error:', e);
      setGeoStatus('error');
      throw e;
    }
  };

  // Master Orchestrator: Single Module or All Modules
  const handleRunAnalysis = async (moduleKey?: 'metadata' | 'manipulation' | 'source' | 'geo') => {
    if (!media) return;

    try {
      let curMeta = metadataResult;
      let curManip = manipulationResult;
      let curSource = sourceResult;
      let curGeo = geoResult;
      let extractedGps: GPSInfo | undefined;

      if (!moduleKey || moduleKey === 'metadata') {
        if (!moduleKey || selectedModules.metadata) {
          const parsed = await runMetadataAnalysis(media);
          curMeta = parsed.metadataResult;
          extractedGps = parsed.gpsInfo;
        }
      }

      if (!moduleKey || moduleKey === 'manipulation') {
        if (!moduleKey || selectedModules.manipulation) {
          curManip = await runManipulationAnalysis(media, curMeta || undefined);
        }
      }

      if (!moduleKey || moduleKey === 'source') {
        if (!moduleKey || selectedModules.source) {
          curSource = await runSourceLookup(media);
        }
      }

      if (!moduleKey || moduleKey === 'geo') {
        if (!moduleKey || selectedModules.geo) {
          curGeo = await runGeolocationAnalysis(media, extractedGps);
        }
      }

      // Compile the final verification report
      const compiled = compileVerificationReport(
        media,
        curMeta || undefined,
        curManip || undefined,
        curSource || undefined,
        curGeo || undefined
      );

      setReport(compiled);
      await saveReportLocally(compiled);
      await loadHistory();
    } catch (err) {
      console.error('Pipeline execution encountered an error:', err);
    }
  };

  // Dynamic ELA re-computation when sliders change
  const handleRecomputeEla = async (quality: number, multiplier: number) => {
    if (!media || media.mediaType !== 'image') return;
    const img = new Image();
    img.src = media.previewUrl;
    await new Promise((res) => {
      if (img.complete) res(null);
      else img.onload = () => res(null);
    });

    const newEla = await performELA(img, quality, multiplier);
    if (manipulationResult) {
      const updated: ManipulationAnalysisResult = {
        ...manipulationResult,
        ela: newEla,
      };
      setManipulationResult(updated);
    }
  };

  // Historical Report Selection
  const handleSelectHistoryReport = (selected: VerificationReport) => {
    setReport(selected);
    if (selected.metadataAnalysis) setMetadataResult(selected.metadataAnalysis);
    if (selected.manipulationAnalysis) setManipulationResult(selected.manipulationAnalysis);
    if (selected.sourceLookup) setSourceResult(selected.sourceLookup);
    if (selected.geolocationAnalysis) setGeoResult(selected.geolocationAnalysis);
    setActiveTab('reports');
  };

  const handleDeleteReport = async (id: string) => {
    await deleteReportById(id);
    await loadHistory();
    if (report?.id === id) {
      setReport(null);
    }
  };

  const handleClearAllData = async () => {
    await clearAllLocalData();
    await loadHistory();
    setReport(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#d1d5db] flex flex-col font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Global Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        media={media}
        onClearMedia={handleClearMedia}
        onOpenAbout={() => setIsAboutOpen(true)}
        onClearAllData={handleClearAllData}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Step 1: Flowchart Pipeline Visualizer */}
        <FlowchartTracker
          media={media}
          metadataStatus={metadataStatus}
          manipulationStatus={manipulationStatus}
          sourceStatus={sourceStatus}
          geoStatus={geoStatus}
          reportReady={report !== null}
          onNavigateTab={setActiveTab}
        />

        {/* Step 2: Media Ingestion Dropzone & Metadata Banner */}
        <MediaUploader
          media={media}
          onMediaLoaded={handleMediaLoaded}
          onClearMedia={handleClearMedia}
          onInitializeScan={() => handleRunAnalysis()}
        />

        {/* Dynamic Tab Views */}
        {activeTab === 'dashboard' && (
          <AnalysisDashboard
            media={media}
            metadataStatus={metadataStatus}
            manipulationStatus={manipulationStatus}
            sourceStatus={sourceStatus}
            geoStatus={geoStatus}
            report={report}
            isAnalyzingAny={isAnalyzingAny}
            selectedModules={selectedModules}
            onToggleModule={handleToggleModule}
            onRunAnalysis={handleRunAnalysis}
            onResetAll={resetAnalysisState}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'analysis' && (
          <AnalysisDashboard
            media={media}
            metadataStatus={metadataStatus}
            manipulationStatus={manipulationStatus}
            sourceStatus={sourceStatus}
            geoStatus={geoStatus}
            report={report}
            isAnalyzingAny={isAnalyzingAny}
            selectedModules={selectedModules}
            onToggleModule={handleToggleModule}
            onRunAnalysis={handleRunAnalysis}
            onResetAll={resetAnalysisState}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'metadata' && (
          <MetadataView
            metadata={metadataResult}
            fileName={media?.name || 'specimen.jpg'}
          />
        )}

        {activeTab === 'forensics' && (
          <ForensicsView
            manipulation={manipulationResult}
            media={media}
            onRecomputeEla={handleRecomputeEla}
          />
        )}

        {activeTab === 'sourcelookup' && (
          <SourceLookupView
            sourceResult={sourceResult}
            media={media}
          />
        )}

        {activeTab === 'geolocation' && (
          <GeolocationView
            geoResult={geoResult}
            media={media}
          />
        )}

        {activeTab === 'reports' && (
          <ReportView
            report={report}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            reports={historyReports}
            onSelectReport={handleSelectHistoryReport}
            onDeleteReport={handleDeleteReport}
            onClearAll={handleClearAllData}
          />
        )}
      </main>

      {/* Methodology Guide Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* Footer matching Professional Polish aesthetic */}
      <footer className="no-print border-t border-[#1f2937] bg-[#0a0a0a] py-3.5 px-4 text-center text-xs text-gray-500">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-gray-400">
            MULTIMEDIA AUTHENTICITY VERIFICATION SYSTEM • CLIENT-SIDE ZERO-KNOWLEDGE ENGINE
          </p>
          <div className="flex items-center gap-4 text-gray-500 font-mono text-[10px] uppercase">
            <span className="text-cyan-400 font-semibold">100% In-Browser</span>
            <span>•</span>
            <span>Zero Remote Telemetry</span>
            <span>•</span>
            <span>GPL / Open Source</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
