/**
 * High-Pass Noise Variance & Inconsistency Analysis
 * Evaluates camera sensor noise uniformity across image partitions
 */

import { NoiseAnalysisResult } from '../types/forensics';

export function analyzeNoisePattern(imgElement: HTMLImageElement): NoiseAnalysisResult {
  const width = Math.min(imgElement.naturalWidth || imgElement.width || 600, 800);
  const height = Math.min(imgElement.naturalHeight || imgElement.height || 600, 800);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot acquire canvas 2D context');

  ctx.drawImage(imgElement, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const src = imgData.data;

  // Create grayscale luminance buffer
  const gray = new Float32Array(width * height);
  for (let i = 0; i < src.length; i += 4) {
    gray[i / 4] = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
  }

  // Apply 3x3 Laplacian high-pass filter to isolate noise
  // Kernel: [0, -1, 0, -1, 4, -1, 0, -1, 0]
  const noiseCanvas = document.createElement('canvas');
  noiseCanvas.width = width;
  noiseCanvas.height = height;
  const noiseCtx = noiseCanvas.getContext('2d');
  if (!noiseCtx) throw new Error('Cannot acquire noise canvas context');

  const noiseData = noiseCtx.createImageData(width, height);
  const noisePixels = noiseData.data;
  const highPass = new Float32Array(width * height);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const val = 
        4 * gray[idx] -
        gray[idx - 1] -
        gray[idx + 1] -
        gray[idx - width] -
        gray[idx + width];

      highPass[idx] = Math.abs(val);

      // Contrast enhanced noise map visualization (cyan/electric tint)
      const mapped = Math.min(255, Math.abs(val) * 4);
      const pIdx = idx * 4;
      noisePixels[pIdx] = Math.floor(mapped * 0.4);
      noisePixels[pIdx + 1] = Math.floor(mapped * 0.9);
      noisePixels[pIdx + 2] = mapped;
      noisePixels[pIdx + 3] = 255;
    }
  }

  noiseCtx.putImageData(noiseData, 0, 0);

  // Divide into 8x8 regions to compute regional noise standard deviations
  const numDivs = 6;
  const blockW = Math.floor((width - 2) / numDivs);
  const blockH = Math.floor((height - 2) / numDivs);
  const regionalVars: number[] = [];

  for (let gy = 0; gy < numDivs; gy++) {
    for (let gx = 0; gx < numDivs; gx++) {
      let sum = 0;
      let sumSq = 0;
      let count = 0;

      for (let y = 1 + gy * blockH; y < 1 + (gy + 1) * blockH; y++) {
        for (let x = 1 + gx * blockW; x < 1 + (gx + 1) * blockW; x++) {
          const v = highPass[y * width + x];
          sum += v;
          sumSq += v * v;
          count++;
        }
      }

      if (count > 0) {
        const mean = sum / count;
        const variance = (sumSq / count) - (mean * mean);
        regionalVars.push(Math.sqrt(Math.max(0, variance)));
      }
    }
  }

  // Global statistics
  const globalMean = regionalVars.reduce((a, b) => a + b, 0) / regionalVars.length;
  let varOfVars = 0;
  for (const v of regionalVars) {
    varOfVars += (v - globalMean) * (v - globalMean);
  }
  const noiseStdDev = Math.sqrt(varOfVars / regionalVars.length);

  // Uniformity score: 100 means completely uniform sensor noise (typical natural camera)
  // Low score means distinct spliced patches with different noise or super smooth AI skin
  const coefficientOfVariation = globalMean > 0 ? noiseStdDev / globalMean : 0;
  let noiseUniformityScore = Math.max(10, Math.min(95, Math.round(100 - coefficientOfVariation * 45)));

  let anomalousRegions = 0;
  for (const v of regionalVars) {
    if (v > globalMean * 2.2 || (globalMean > 5 && v < globalMean * 0.25)) {
      anomalousRegions++;
    }
  }

  return {
    noiseMapUrl: noiseCanvas.toDataURL('image/png'),
    globalNoiseLevel: parseFloat(globalMean.toFixed(2)),
    noiseUniformityScore,
    isInconsistent: anomalousRegions >= 3,
    anomalousRegionsCount: anomalousRegions,
  };
}
