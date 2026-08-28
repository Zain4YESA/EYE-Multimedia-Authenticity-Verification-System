/**
 * Color Distribution, Channel Clipping & Chrominance Analysis
 */

import { ColorAnalysisResult } from '../types/forensics';

export function analyzeColorDistribution(imgElement: HTMLImageElement): ColorAnalysisResult {
  const width = Math.min(imgElement.naturalWidth || imgElement.width || 400, 600);
  const height = Math.min(imgElement.naturalHeight || imgElement.height || 400, 600);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot acquire canvas context');

  ctx.drawImage(imgElement, 0, 0, width, height);
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // 256-bin histograms
  const r = new Array(256).fill(0);
  const g = new Array(256).fill(0);
  const b = new Array(256).fill(0);
  const l = new Array(256).fill(0);

  let clippedPixels = 0;
  const totalPixels = width * height;

  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const lum = Math.floor(0.299 * red + 0.587 * green + 0.114 * blue);

    r[red]++;
    g[green]++;
    b[blue]++;
    l[lum]++;

    // Check for clipped extreme values (0 or 255 across multiple channels)
    if (
      (red >= 254 && green >= 254 && blue >= 254) ||
      (red <= 1 && green <= 1 && blue <= 1)
    ) {
      clippedPixels++;
    }
  }

  const channelClippingRatio = parseFloat((clippedPixels / totalPixels).toFixed(4));

  // Compute chrominance distribution regularity
  // AI generators often show super uniform chrominance or severe saturation peaks
  let redPeak = Math.max(...r);
  let bluePeak = Math.max(...b);
  let chrominanceAnomalyScore = 85;

  if (channelClippingRatio > 0.18) {
    chrominanceAnomalyScore -= 30; // heavy blown out regions
  }
  if (redPeak > totalPixels * 0.25 || bluePeak > totalPixels * 0.25) {
    chrominanceAnomalyScore -= 20; // color quant clustering
  }

  return {
    histogram: { r, g, b, l },
    channelClippingRatio,
    chrominanceAnomalyScore: Math.max(10, Math.min(95, chrominanceAnomalyScore)),
    colorSpace: 'sRGB / Rec.709 Standard Gamut',
  };
}
