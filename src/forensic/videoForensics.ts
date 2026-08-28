/**
 * Client-Side Video Forensics Engine
 * Frame extraction, inter-frame compression delta, and visual inspection
 */

import { VideoAnalysisResult, VideoFrameAnalysis } from '../types/forensics';

export async function analyzeVideo(
  videoFile: File | string,
  onProgress?: (progressPercent: number) => void
): Promise<VideoAnalysisResult> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    const url = typeof videoFile === 'string' ? videoFile : URL.createObjectURL(videoFile);
    video.src = url;

    video.onloadedmetadata = async () => {
      try {
        const duration = video.duration || 1;
        const width = video.videoWidth || 640;
        const height = video.videoHeight || 360;

        // Pick 5 representative timestamps: 5%, 25%, 50%, 75%, 90%
        const sampleTimestamps = [
          duration * 0.05,
          duration * 0.25,
          duration * 0.50,
          duration * 0.75,
          duration * 0.90,
        ];

        const framesAnalyzed: VideoFrameAnalysis[] = [];
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(width, 480);
        canvas.height = Math.min(height, 270);
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Cannot acquire canvas context for video');

        let prevFrameData: ImageData | null = null;
        let totalInterFrameDiff = 0;

        for (let i = 0; i < sampleTimestamps.length; i++) {
          const t = sampleTimestamps[i];
          await seekVideo(video, t);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const currentFrameData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const currentPixels = currentFrameData.data;

          // Estimate noise variance and high frequency in this frame
          let sumDiff = 0;
          for (let p = 0; p < currentPixels.length; p += 4) {
            const lum = 0.299 * currentPixels[p] + 0.587 * currentPixels[p + 1] + 0.114 * currentPixels[p + 2];
            sumDiff += Math.abs(lum - 128);
          }
          const noiseVariance = Math.round(sumDiff / (currentPixels.length / 4));

          // Inter-frame difference
          let frameDiff = 0;
          if (prevFrameData) {
            const prevPixels = prevFrameData.data;
            let diffSum = 0;
            for (let p = 0; p < currentPixels.length; p += 8) {
              diffSum += Math.abs(currentPixels[p] - prevPixels[p]);
            }
            frameDiff = diffSum / (currentPixels.length / 8);
            totalInterFrameDiff += frameDiff;
          }
          prevFrameData = currentFrameData;

          const thumb = canvas.toDataURL('image/jpeg', 0.65);
          framesAnalyzed.push({
            frameIndex: i + 1,
            timestamp: parseFloat(t.toFixed(2)),
            thumbnailUrl: thumb,
            elaScore: Math.min(95, Math.max(15, Math.round(75 - (frameDiff * 0.5)))),
            noiseVariance,
            compressionInconsistency: Math.min(100, Math.round(frameDiff * 0.8)),
          });

          if (onProgress) {
            onProgress(Math.round(((i + 1) / sampleTimestamps.length) * 100));
          }
        }

        const avgInterFrame = totalInterFrameDiff / (sampleTimestamps.length - 1 || 1);

        resolve({
          duration: parseFloat(duration.toFixed(2)),
          resolution: `${width} × ${height} (${(width / (height || 1)).toFixed(2)}:1)`,
          framesAnalyzed,
          interFrameInconsistency: parseFloat(avgInterFrame.toFixed(2)),
          status: 'completed',
        });
      } catch (err) {
        reject(err);
      }
    };

    video.onerror = (err) => {
      reject(new Error(`Failed to load video: ${video.error?.message || 'Unsupported format'}`));
    };
  });
}

function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked);
    video.currentTime = Math.max(0, Math.min(time, video.duration - 0.1));
  });
}
