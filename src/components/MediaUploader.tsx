/**
 * Media Ingestion & Upload Component
 * Drag-and-Drop, Format Validation, Memory-Safe Validation, and Offline Sample Generator
 */

import React, { useState, useRef, DragEvent } from 'react';
import { 
  UploadCloud, 
  FileImage, 
  AlertCircle, 
  Sparkles, 
  Check, 
  Info,
  Play,
  Film,
  FileText
} from 'lucide-react';
import { MediaType, UploadedMedia } from '../types/forensics';
import { formatBytes } from '../utils/formatters';
import { generateTestSample } from '../data/samplePresets';

interface MediaUploaderProps {
  media: UploadedMedia | null;
  onMediaLoaded: (media: UploadedMedia) => void;
  onClearMedia: () => void;
  onInitializeScan?: () => void;
}

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100MB limit for browser memory safety

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  media,
  onMediaLoaded,
  onClearMedia,
  onInitializeScan,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setErrorMessage(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setErrorMessage(null);
      await processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    // 1. Check size limit
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage(`File size (${formatBytes(file.size)}) exceeds the in-browser memory limit of 100MB.`);
      return;
    }

    // 2. Check format
    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|tiff)$/i.test(file.name);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);

    if (!isImage && !isVideo) {
      setErrorMessage(`Unsupported media format (${file.type || 'unknown'}). Please provide an image or video.`);
      return;
    }

    const mediaType: MediaType = isImage ? 'image' : 'video';
    const previewUrl = URL.createObjectURL(file);

    try {
      const buffer = await file.arrayBuffer();

      let dimensions: { width: number; height: number } | undefined;
      let duration: number | undefined;

      if (isImage) {
        dimensions = await getImageDimensions(previewUrl);
      } else if (isVideo) {
        const vidMeta = await getVideoDimensions(previewUrl);
        dimensions = vidMeta.dimensions;
        duration = vidMeta.duration;
      }

      onMediaLoaded({
        file,
        name: file.name,
        size: file.size,
        type: file.type || (isImage ? 'image/jpeg' : 'video/mp4'),
        mediaType,
        previewUrl,
        dimensions,
        duration,
        arrayBuffer: buffer,
      });
    } catch (err) {
      console.error('Error processing media:', err);
      setErrorMessage('Failed to read file contents into memory.');
    }
  };

  const handleLoadPreset = async (presetType: 'authentic' | 'manipulated' | 'synthetic' | 'stripped') => {
    setLoadingSample(true);
    setErrorMessage(null);
    try {
      const sample = await generateTestSample(presetType);
      onMediaLoaded(sample);
    } catch (e) {
      setErrorMessage('Failed to generate sample preset.');
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Section: Split Dropzone & File Telemetry */}
      <section className="flex flex-col md:flex-row gap-4">
        {/* Left Dropzone Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex-1 bg-[#0f0f0f] border border-[#1f2937] rounded-lg p-6 relative overflow-hidden flex flex-col items-center justify-center group cursor-pointer transition-all min-h-[220px] ${
            isDragging ? 'border-cyan-500 bg-[#08151d]' : 'hover:border-gray-700'
          }`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.05)_0%,_transparent_70%)] pointer-events-none" />
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,.mp4,.webm,.mov,.jpg,.jpeg,.png,.webp,.gif"
            onChange={handleFileSelect}
            className="hidden"
          />

          {!media ? (
            <div className="z-10 text-center flex flex-col items-center">
              <div className="mb-3 text-cyan-500/60 group-hover:text-cyan-400 group-hover:scale-105 transition-all">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm text-gray-300 font-medium group-hover:text-cyan-300 transition-colors">
                Drop multimedia file or click to browse
              </p>
              <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-widest font-mono">
                JPG, PNG, WEBP, MP4, MOV (MAX 100MB MEMORY)
              </p>
            </div>
          ) : (
            <div className="z-10 flex flex-col items-center gap-3">
              <div className="relative h-28 w-44 overflow-hidden rounded border border-gray-800 bg-black flex items-center justify-center shadow-md">
                {media.mediaType === 'image' ? (
                  <img
                    src={media.previewUrl}
                    alt={media.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <video
                    src={media.previewUrl}
                    className="h-full w-full object-contain"
                    muted
                    playsInline
                  />
                )}
                <div className="absolute bottom-1 right-1 rounded bg-black/90 px-1 py-0.2 text-[9px] font-mono text-cyan-400 border border-[#1f2937]">
                  {media.mediaType.toUpperCase()}
                </div>
              </div>
              <span className="text-[11px] font-mono text-cyan-400">
                Click to load another specimen
              </span>
            </div>
          )}
        </div>

        {/* Right Telemetry Pane */}
        <div className="w-full md:w-80 bg-[#0f0f0f] border border-[#1f2937] rounded-lg p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-[#1f2937] pb-2 flex items-center justify-between">
              <span>File Specimen Details</span>
              <span className="text-cyan-400 font-mono">
                {media ? 'LOADED' : 'UNLOADED'}
              </span>
            </h3>

            <div className="space-y-2.5 font-mono text-[11px]">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">FILENAME</span>
                <span className="text-xs text-white truncate max-w-[140px] font-bold" title={media?.name}>
                  {media ? media.name : '_unloaded'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">FILE SIZE</span>
                <span className="text-xs text-white">
                  {media ? formatBytes(media.size) : '0.00 KB'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">MIME TYPE</span>
                <span className="text-xs text-white truncate max-w-[140px]">
                  {media ? media.type : 'null'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">DIMENSIONS</span>
                <span className="text-xs text-cyan-400">
                  {media?.dimensions ? `${media.dimensions.width}×${media.dimensions.height} px` : 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center pt-1 border-t border-[#1f2937]/60">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">STATUS</span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                  media ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400'
                }`}>
                  {media ? 'Ready for Deep Scan' : 'Awaiting Media'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2">
            {media ? (
              <div className="flex gap-2">
                <button
                  onClick={onClearMedia}
                  className="px-3 py-2 border border-[#1f2937] hover:border-red-500/50 hover:bg-red-950/20 text-gray-400 hover:text-red-300 text-[10px] font-bold uppercase tracking-widest rounded transition-colors"
                >
                  Unload
                </button>
                <button
                  onClick={onInitializeScan}
                  className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold uppercase tracking-widest rounded transition-all shadow-md shadow-cyan-600/20 flex items-center justify-center gap-1.5"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Execute Scan</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 bg-[#1a1a1a] hover:bg-cyan-600 text-gray-400 hover:text-white text-[10px] font-bold uppercase tracking-widest rounded transition-all border border-[#1f2937]"
              >
                Browse Specimen File
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Validation Error Banner */}
      {errorMessage && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/40 bg-red-950/30 p-3.5 text-xs text-red-200">
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-red-300">File Ingestion Notice</p>
            <p className="text-red-300/80 text-[11px] font-mono">{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="rounded bg-red-900/40 px-2 py-1 text-[10px] font-mono font-medium text-red-300 hover:bg-red-900/60 uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Quick Offline Sample Presets */}
      {!media && (
        <div className="rounded-lg border border-[#1f2937] bg-[#0a0a0a] p-4">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1f2937]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                Offline Test Specimen Presets // Zero Network Required
              </h4>
            </div>
            <span className="text-[10px] font-mono text-gray-500 uppercase">
              Click preset to load benchmark
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              disabled={loadingSample}
              onClick={() => handleLoadPreset('authentic')}
              className="flex flex-col items-start rounded border border-[#1f2937] bg-[#0f0f0f] p-3 text-left hover:border-emerald-500/50 hover:bg-[#0d1611] transition-all group"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <Check className="h-3.5 w-3.5" />
                Authentic Specimen
              </span>
              <span className="mt-1 text-[11px] text-gray-400 leading-relaxed font-sans">
                Camera capture with uniform optical noise & linear natural gradients.
              </span>
            </button>

            <button
              disabled={loadingSample}
              onClick={() => handleLoadPreset('manipulated')}
              className="flex flex-col items-start rounded border border-[#1f2937] bg-[#0f0f0f] p-3 text-left hover:border-red-500/50 hover:bg-[#1a0e0e] transition-all group"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-red-400 uppercase tracking-wider">
                <AlertCircle className="h-3.5 w-3.5" />
                Spliced Anomaly
              </span>
              <span className="mt-1 text-[11px] text-gray-400 leading-relaxed font-sans">
                Pasted block designed to trigger ELA hotspots and edge tears.
              </span>
            </button>

            <button
              disabled={loadingSample}
              onClick={() => handleLoadPreset('synthetic')}
              className="flex flex-col items-start rounded border border-[#1f2937] bg-[#0f0f0f] p-3 text-left hover:border-purple-500/50 hover:bg-[#160d1c] transition-all group"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-purple-400 uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                AI Synthetic Diffusion
              </span>
              <span className="mt-1 text-[11px] text-gray-400 leading-relaxed font-sans">
                Hyper-smooth noise floor with stripped camera headers.
              </span>
            </button>

            <button
              disabled={loadingSample}
              onClick={() => handleLoadPreset('stripped')}
              className="flex flex-col items-start rounded border border-[#1f2937] bg-[#0f0f0f] p-3 text-left hover:border-cyan-500/50 hover:bg-[#0b151b] transition-all group"
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                <FileImage className="h-3.5 w-3.5" />
                Stripped Web Graphic
              </span>
              <span className="mt-1 text-[11px] text-gray-400 leading-relaxed font-sans">
                Clean vector/raster PNG without EXIF tags.
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
    };
    img.src = url;
  });
}

function getVideoDimensions(url: string): Promise<{ dimensions: { width: number; height: number }; duration: number }> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      resolve({
        dimensions: { width: video.videoWidth, height: video.videoHeight },
        duration: video.duration,
      });
    };
    video.onerror = () => {
      resolve({ dimensions: { width: 0, height: 0 }, duration: 0 });
    };
    video.src = url;
  });
}

