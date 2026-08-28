/**
 * Error Level Analysis (ELA) Engine
 * Genuine client-side canvas-based recompression difference analyzer
 */

import { ELAResult } from '../types/forensics';

export async function performELA(
  imgElement: HTMLImageElement,
  quality = 0.75,
  multiplier = 20
): Promise<ELAResult> {
  const width = Math.min(imgElement.naturalWidth || imgElement.width || 800, 1600);
  const height = Math.min(imgElement.naturalHeight || imgElement.height || 600, 1200);

  // 1. Original canvas
  const origCanvas = document.createElement('canvas');
  origCanvas.width = width;
  origCanvas.height = height;
  const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
  if (!origCtx) throw new Error('Cannot acquire canvas 2D context');

  origCtx.drawImage(imgElement, 0, 0, width, height);
  const origData = origCtx.getImageData(0, 0, width, height);

  // 2. Recompress as JPEG
  const jpegDataUrl = origCanvas.toDataURL('image/jpeg', quality);

  // 3. Load recompressed image into secondary canvas
  const recompressedImg = new Image();
  await new Promise<void>((resolve, reject) => {
    recompressedImg.onload = () => resolve();
    recompressedImg.onerror = reject;
    recompressedImg.src = jpegDataUrl;
  });

  const recompCanvas = document.createElement('canvas');
  recompCanvas.width = width;
  recompCanvas.height = height;
  const recompCtx = recompCanvas.getContext('2d', { willReadFrequently: true });
  if (!recompCtx) throw new Error('Cannot acquire recompression 2D context');

  recompCtx.drawImage(recompressedImg, 0, 0, width, height);
  const recompData = recompCtx.getImageData(0, 0, width, height);

  // 4. Compute pixel difference and amplified ELA map
  const elaCanvas = document.createElement('canvas');
  elaCanvas.width = width;
  elaCanvas.height = height;
  const elaCtx = elaCanvas.getContext('2d');
  if (!elaCtx) throw new Error('Cannot acquire ELA 2D context');

  const elaData = elaCtx.createImageData(width, height);
  const origPixels = origData.data;
  const recompPixels = recompData.data;
  const outPixels = elaData.data;

  let totalDiff = 0;
  let maxDiff = 0;
  const pixelCount = width * height;
  const diffValues: number[] = [];

  // Divide into grid blocks (16x16) to find high localized variance (splicing hotspots)
  const blockSize = 16;
  const blocksX = Math.floor(width / blockSize);
  const blocksY = Math.floor(height / blockSize);
  const blockErrors = new Float32Array(blocksX * blocksY);

  for (let i = 0; i < origPixels.length; i += 4) {
    const dr = Math.abs(origPixels[i] - recompPixels[i]);
    const dg = Math.abs(origPixels[i + 1] - recompPixels[i + 1]);
    const db = Math.abs(origPixels[i + 2] - recompPixels[i + 2]);
    const avgPixDiff = (dr + dg + db) / 3;

    diffValues.push(avgPixDiff);
    totalDiff += avgPixDiff;
    if (avgPixDiff > maxDiff) maxDiff = avgPixDiff;

    // Amplified ELA visualization
    outPixels[i] = Math.min(255, dr * multiplier);
    outPixels[i + 1] = Math.min(255, dg * multiplier);
    outPixels[i + 2] = Math.min(255, db * multiplier);
    outPixels[i + 3] = 255;

    // Grid tracking
    const pxIndex = i / 4;
    const x = pxIndex % width;
    const y = Math.floor(pxIndex / width);
    const bx = Math.floor(x / blockSize);
    const by = Math.floor(y / blockSize);
    if (bx < blocksX && by < blocksY) {
      blockErrors[by * blocksX + bx] += avgPixDiff;
    }
  }

  elaCtx.putImageData(elaData, 0, 0);

  const averageError = totalDiff / pixelCount;
  
  // Variance
  let sumSqDiff = 0;
  for (let i = 0; i < diffValues.length; i += 10) {
    const d = diffValues[i] - averageError;
    sumSqDiff += d * d;
  }
  const errorVariance = Math.sqrt(sumSqDiff / (diffValues.length / 10));

  // Check for hotspot anomalies (blocks with error > 3x mean)
  let hotspotBlocks = 0;
  const meanBlockError = totalDiff / (blocksX * blocksY);
  for (let i = 0; i < blockErrors.length; i++) {
    if (blockErrors[i] > meanBlockError * 2.8 && blockErrors[i] > 100) {
      hotspotBlocks++;
    }
  }

  const hotspotsDetected = hotspotBlocks > 5;
  
  // Calculate Anomaly Score (0 is completely uniform, 100 is heavy localized splicing/recompression disparity)
  let anomalyScore = Math.min(100, Math.round((errorVariance / (averageError + 1)) * 25 + (hotspotBlocks > 0 ? 30 : 0)));
  if (averageError < 1.5 && errorVariance < 1.5) {
    // Very flat error level (either high quality original or uncompressed)
    anomalyScore = Math.min(anomalyScore, 20);
  }

  return {
    elaDataUrl: elaCanvas.toDataURL('image/png'),
    averageError: parseFloat(averageError.toFixed(2)),
    maxError: parseFloat(maxDiff.toFixed(2)),
    errorVariance: parseFloat(errorVariance.toFixed(2)),
    hotspotsDetected,
    anomalyScore,
  };
}
