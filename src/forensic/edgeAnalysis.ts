/**
 * Sobel Edge Gradient & Boundary Inconsistency Analysis
 * Detects composite seams, sharp cut-and-paste boundaries, or unnatural blending
 */

import { EdgeAnalysisResult } from '../types/forensics';

export function analyzeEdgeGradients(imgElement: HTMLImageElement): EdgeAnalysisResult {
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

  // Grayscale
  const gray = new Float32Array(width * height);
  for (let i = 0; i < src.length; i += 4) {
    gray[i / 4] = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
  }

  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = width;
  edgeCanvas.height = height;
  const edgeCtx = edgeCanvas.getContext('2d');
  if (!edgeCtx) throw new Error('Cannot acquire edge canvas context');

  const edgeData = edgeCtx.createImageData(width, height);
  const edgePixels = edgeData.data;

  let totalMagnitude = 0;
  let extremeEdges = 0;
  const pixelCount = (width - 2) * (height - 2);

  // Sobel convolution
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      // Gx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
      const gx =
        -1 * gray[idx - width - 1] + 1 * gray[idx - width + 1] +
        -2 * gray[idx - 1]         + 2 * gray[idx + 1] +
        -1 * gray[idx + width - 1] + 1 * gray[idx + width + 1];

      // Gy = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]
      const gy =
        -1 * gray[idx - width - 1] - 2 * gray[idx - width] - 1 * gray[idx - width + 1] +
         1 * gray[idx + width - 1] + 2 * gray[idx + width] + 1 * gray[idx + width + 1];

      const mag = Math.sqrt(gx * gx + gy * gy);
      totalMagnitude += mag;

      if (mag > 320) extremeEdges++;

      const pIdx = idx * 4;
      // High-tech emerald gradient edge visualization
      const norm = Math.min(255, mag);
      edgePixels[pIdx] = Math.floor(norm * 0.15);
      edgePixels[pIdx + 1] = Math.floor(norm * 0.95);
      edgePixels[pIdx + 2] = Math.floor(norm * 0.65);
      edgePixels[pIdx + 3] = norm > 20 ? 255 : 0;
    }
  }

  edgeCtx.putImageData(edgeData, 0, 0);

  const avgMagnitude = totalMagnitude / (pixelCount || 1);
  const extremeRatio = extremeEdges / (pixelCount || 1);

  // Score computation: 100 = smooth coherent transitions; lower = jagged composite artifacts
  const edgeDiscontinuityScore = Math.max(15, Math.min(95, Math.round(100 - (extremeRatio * 500))));

  return {
    edgeMapUrl: edgeCanvas.toDataURL('image/png'),
    edgeDiscontinuityScore,
    sharpTransitionsDetected: extremeRatio > 0.04 || avgMagnitude > 85,
  };
}
