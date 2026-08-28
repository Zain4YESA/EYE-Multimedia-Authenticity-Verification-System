/**
 * Perceptual and Cryptographic Hashing Engine
 * Implements SHA-256, Average Hash (aHash), Difference Hash (dHash), and Perceptual DCT Hash (pHash)
 * 100% Client-Side & Open-Source
 */

import { PerceptualHashes } from '../types/forensics';

export async function generateCryptoSha256(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateAHash(imgElement: HTMLImageElement): { hex: string; binary: string } {
  // 1. Resize to 8x8 grayscale
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { hex: '0'.repeat(16), binary: '0'.repeat(64) };

  ctx.drawImage(imgElement, 0, 0, 8, 8);
  const imgData = ctx.getImageData(0, 0, 8, 8).data;

  const gray: number[] = [];
  let sum = 0;
  for (let i = 0; i < imgData.length; i += 4) {
    const lum = Math.floor(0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2]);
    gray.push(lum);
    sum += lum;
  }

  const avg = sum / 64;
  let binary = '';
  for (let i = 0; i < 64; i++) {
    binary += gray[i] >= avg ? '1' : '0';
  }

  const hex = binaryToHex(binary);
  return { hex, binary };
}

export function generateDHash(imgElement: HTMLImageElement): { hex: string; binary: string } {
  // 1. Resize to 9x8 (9 columns, 8 rows)
  const canvas = document.createElement('canvas');
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { hex: '0'.repeat(16), binary: '0'.repeat(64) };

  ctx.drawImage(imgElement, 0, 0, 9, 8);
  const imgData = ctx.getImageData(0, 0, 9, 8).data;

  const grayMatrix: number[][] = [];
  for (let y = 0; y < 8; y++) {
    const row: number[] = [];
    for (let x = 0; x < 9; x++) {
      const idx = (y * 9 + x) * 4;
      const lum = Math.floor(0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2]);
      row.push(lum);
    }
    grayMatrix.push(row);
  }

  let binary = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      binary += grayMatrix[y][x] > grayMatrix[y][x + 1] ? '1' : '0';
    }
  }

  const hex = binaryToHex(binary);
  return { hex, binary };
}

export function generatePHash(imgElement: HTMLImageElement): { hex: string; binary: string } {
  // 1. Resize to 32x32 grayscale
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { hex: '0'.repeat(16), binary: '0'.repeat(64) };

  ctx.drawImage(imgElement, 0, 0, 32, 32);
  const imgData = ctx.getImageData(0, 0, 32, 32).data;

  const matrix: number[][] = [];
  for (let y = 0; y < 32; y++) {
    const row: number[] = [];
    for (let x = 0; x < 32; x++) {
      const idx = (y * 32 + x) * 4;
      const lum = 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
      row.push(lum);
    }
    matrix.push(row);
  }

  // 2. 2D Discrete Cosine Transform (DCT)
  const dct = computeDCT2D(matrix, 32);

  // 3. Extract top-left 8x8 low frequency coefficients (excluding DC at [0,0])
  const lowFreq: number[] = [];
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      if (u === 0 && v === 0) continue; // skip DC
      lowFreq.push(dct[u][v]);
    }
  }

  // 4. Compute Median of 63 AC coefficients
  const sorted = [...lowFreq].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];

  // 5. Compute 64-bit binary
  let binary = '';
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      binary += dct[u][v] > median ? '1' : '0';
    }
  }

  const hex = binaryToHex(binary);
  return { hex, binary };
}

function computeDCT2D(matrix: number[][], N: number): number[][] {
  const dct: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  const factor = Math.PI / (2 * N);

  for (let u = 0; u < N; u++) {
    for (let v = 0; v < N; v++) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          sum += matrix[i][j] * Math.cos((2 * i + 1) * u * factor) * Math.cos((2 * j + 1) * v * factor);
        }
      }
      const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      dct[u][v] = (2 / N) * cu * cv * sum;
    }
  }
  return dct;
}

function binaryToHex(binary: string): string {
  let hex = '';
  for (let i = 0; i < binary.length; i += 4) {
    const chunk = binary.substring(i, i + 4);
    hex += parseInt(chunk, 2).toString(16);
  }
  return hex.toUpperCase();
}

export async function computeAllHashes(
  buffer: ArrayBuffer,
  imgElement: HTMLImageElement
): Promise<PerceptualHashes> {
  const sha256 = await generateCryptoSha256(buffer);
  const aHashRes = generateAHash(imgElement);
  const dHashRes = generateDHash(imgElement);
  const pHashRes = generatePHash(imgElement);

  return {
    sha256,
    aHash: aHashRes.hex,
    dHash: dHashRes.hex,
    pHash: pHashRes.hex,
    aHashBinary: aHashRes.binary,
    dHashBinary: dHashRes.binary,
    pHashBinary: pHashRes.binary,
  };
}
