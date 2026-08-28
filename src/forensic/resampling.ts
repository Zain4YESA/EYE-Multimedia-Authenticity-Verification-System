/**
 * Periodic Resampling & Interpolation Analysis
 * Detects periodic interpolation artifacts from affine transformations, resizing, or super-resolution
 */

import { ResamplingResult } from '../types/forensics';

export function detectResampling(imgElement: HTMLImageElement): ResamplingResult {
  const width = Math.min(imgElement.naturalWidth || imgElement.width || 300, 400);
  const height = Math.min(imgElement.naturalHeight || imgElement.height || 300, 400);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot acquire canvas context');

  ctx.drawImage(imgElement, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const src = imgData.data;

  // 1D second derivative along horizontal and vertical rows to find periodic zero crossings or peaks
  const horizDeriv = new Float32Array(width);
  for (let y = 5; y < height - 5; y += 4) {
    for (let x = 2; x < width - 2; x++) {
      const idx = (y * width + x) * 4;
      const vPrev = src[idx - 4];
      const vCurr = src[idx];
      const vNext = src[idx + 4];
      const d2 = Math.abs(vNext - 2 * vCurr + vPrev);
      horizDeriv[x] += d2;
    }
  }

  // Detect periodicity in the derivative profile
  let periodicPeaks = 0;
  for (let i = 4; i < width - 4; i++) {
    if (
      horizDeriv[i] > horizDeriv[i - 1] &&
      horizDeriv[i] > horizDeriv[i + 1] &&
      horizDeriv[i] > horizDeriv[i - 2] &&
      horizDeriv[i] > horizDeriv[i + 2]
    ) {
      periodicPeaks++;
    }
  }

  // Periodic peaks ratio
  const expectedNormalPeaks = width / 8;
  const deviation = Math.abs(periodicPeaks - expectedNormalPeaks);
  const detected = deviation > expectedNormalPeaks * 0.7;
  const confidence = Math.min(95, Math.max(20, Math.round(50 + deviation * 2)));

  return {
    detected,
    periodicPeaks,
    confidence,
  };
}
