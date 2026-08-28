/**
 * Types & Interfaces for Multimedia Authenticity Verification System
 * Open-Source & Client-Side Forensic Engine
 */

export type MediaType = 'image' | 'video' | 'unknown';

export type AnalysisStatus = 'idle' | 'pending' | 'analyzing' | 'completed' | 'error' | 'skipped';

export type IndicatorSeverity = 'low' | 'medium' | 'high' | 'critical' | 'clean';

export type OverallVerdict = 
  | 'Likely Authentic'
  | 'No Strong Manipulation Indicators Found'
  | 'Inconclusive'
  | 'Potentially Manipulated'
  | 'Potentially Synthetic';

export interface ForensicIndicator {
  id: string;
  name: string;
  category: 'metadata' | 'compression' | 'noise' | 'edge' | 'synthetic' | 'source' | 'geo';
  severity: IndicatorSeverity;
  score: number; // 0 (bad/suspicious) to 100 (clean/authentic)
  description: string;
  details?: string;
  technique: string;
}

export interface MetadataField {
  key: string;
  label: string;
  value: string;
  category: 'file' | 'camera' | 'exposure' | 'software' | 'gps' | 'xmp' | 'iptc' | 'other';
  isSuspicious?: boolean;
  suspicionReason?: string;
}

export interface GPSInfo {
  hasGps: boolean;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  latitudeRef?: string;
  longitudeRef?: string;
  formattedDms?: string;
  address?: string;
  mapUrl?: string;
  rawGpsTags?: Record<string, string>;
}

export interface MetadataAnalysisResult {
  status: AnalysisStatus;
  fields: MetadataField[];
  suspiciousFindings: string[];
  cameraMake?: string;
  cameraModel?: string;
  softwareUsed?: string;
  creationDate?: string;
  modifyDate?: string;
  isSoftwareEdited: boolean;
  isMetadataStripped: boolean;
  hasInconsistentTimestamps: boolean;
  score: number; // 0 - 100
}

export interface ELAResult {
  elaDataUrl: string;
  averageError: number;
  maxError: number;
  errorVariance: number;
  hotspotsDetected: boolean;
  anomalyScore: number; // 0 - 100
}

export interface NoiseAnalysisResult {
  noiseMapUrl: string;
  globalNoiseLevel: number;
  noiseUniformityScore: number; // 0-100
  isInconsistent: boolean;
  anomalousRegionsCount: number;
}

export interface EdgeAnalysisResult {
  edgeMapUrl: string;
  edgeDiscontinuityScore: number; // 0-100
  sharpTransitionsDetected: boolean;
}

export interface ColorAnalysisResult {
  histogram: { r: number[]; g: number[]; b: number[]; l: number[] };
  channelClippingRatio: number;
  chrominanceAnomalyScore: number;
  colorSpace: string;
}

export interface ResamplingResult {
  detected: boolean;
  periodicPeaks: number;
  confidence: number;
}

export interface VideoFrameAnalysis {
  frameIndex: number;
  timestamp: number;
  thumbnailUrl: string;
  elaScore: number;
  noiseVariance: number;
  compressionInconsistency: number;
}

export interface VideoAnalysisResult {
  duration: number;
  resolution: string;
  framerate?: number;
  codec?: string;
  bitrate?: number;
  framesAnalyzed: VideoFrameAnalysis[];
  interFrameInconsistency: number;
  status: AnalysisStatus;
}

export interface SyntheticDetectionResult {
  status: AnalysisStatus;
  verdict: 'Likely Natural' | 'Possibly Edited' | 'Possibly AI Generated' | 'Strong Synthetic Indicators' | 'Inconclusive';
  confidence: number; // 0 - 100
  indicators: ForensicIndicator[];
  heuristicBreakdown: {
    frequencyAnomalyScore: number;
    colorDistributionAnomalyScore: number;
    noiseUniformityScore: number;
    metadataMissingPenalty: number;
    edgeSmoothnessScore: number;
    compressionArtifactsScore: number;
  };
  limitations: string[];
}

export interface PerceptualHashes {
  sha256: string;
  aHash: string; // Average Hash (64-bit hex)
  dHash: string; // Difference Hash (64-bit hex)
  pHash: string; // Perceptual Hash (DCT approx, 64-bit hex)
  aHashBinary: string;
  dHashBinary: string;
  pHashBinary: string;
}

export interface PublicSourceMatch {
  title: string;
  sourceName: string;
  url: string;
  thumbnail?: string;
  similarityNote?: string;
  license?: string;
}

export interface SourceLookupResult {
  status: AnalysisStatus;
  hashes: PerceptualHashes;
  publicMatches: PublicSourceMatch[];
  queryTerms: string[];
  disclaimer: string;
  searchedSources: string[];
}

export interface ManipulationAnalysisResult {
  status: AnalysisStatus;
  ela?: ELAResult;
  noise?: NoiseAnalysisResult;
  edge?: EdgeAnalysisResult;
  color?: ColorAnalysisResult;
  resampling?: ResamplingResult;
  videoAnalysis?: VideoAnalysisResult;
  synthetic: SyntheticDetectionResult;
  indicators: ForensicIndicator[];
  score: number; // 0 - 100
}

export interface GeolocationAnalysisResult {
  status: AnalysisStatus;
  gps: GPSInfo;
  lookupAttempted: boolean;
  score: number;
}

export interface VerificationReport {
  id: string;
  timestamp: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  mediaType: MediaType;
  dimensions?: { width: number; height: number };
  duration?: number;
  previewUrl: string;
  
  // 4 Core pillars
  metadataAnalysis?: MetadataAnalysisResult;
  manipulationAnalysis?: ManipulationAnalysisResult;
  sourceLookup?: SourceLookupResult;
  geolocationAnalysis?: GeolocationAnalysisResult;

  // Overall scoring & verdict
  scores: {
    overall: number; // 0 - 100
    metadataConsistency: number;
    manipulationIntegrity: number;
    syntheticIntegrity: number;
    sourceConsistency: number;
    geolocationConsistency: number | null;
  };
  verdict: OverallVerdict;
  verdictConfidence: number; // 0 - 100
  summary: string;
  allIndicators: ForensicIndicator[];
  warnings: string[];
  limitations: string[];
}

export interface UploadedMedia {
  file?: File;
  name: string;
  size: number;
  type: string;
  mediaType: MediaType;
  previewUrl: string;
  dimensions?: { width: number; height: number };
  duration?: number;
  arrayBuffer?: ArrayBuffer;
  isPreset?: boolean;
  presetDescription?: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'analysis'
  | 'metadata'
  | 'forensics'
  | 'sourcelookup'
  | 'geolocation'
  | 'reports'
  | 'history'
  | 'about';
