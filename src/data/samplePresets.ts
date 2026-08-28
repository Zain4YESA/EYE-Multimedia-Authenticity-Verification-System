/**
 * Built-in Offline Forensic Test Samples
 * Generates genuine in-browser sample files for immediate testing
 */

import { UploadedMedia } from '../types/forensics';

export function generateTestSample(type: 'authentic' | 'manipulated' | 'synthetic' | 'stripped'): Promise<UploadedMedia> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d')!;

    if (type === 'authentic') {
      // Natural landscape with realistic camera sensor noise and natural gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 480);
      grad.addColorStop(0, '#1e3a8a');
      grad.addColorStop(0.5, '#60a5fa');
      grad.addColorStop(0.8, '#d97706');
      grad.addColorStop(1, '#15803d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 480);

      // Add realistic simulated camera sensor grain
      const imgData = ctx.getImageData(0, 0, 640, 480);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const noise = (Math.random() - 0.5) * 14;
        d[i] = Math.max(0, Math.min(255, d[i] + noise));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + noise));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + noise));
      }
      ctx.putImageData(imgData, 0, 0);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Sample: Authentic Capture Test', 30, 60);
      ctx.font = '16px sans-serif';
      ctx.fillText('Optical sensor grain & natural linear gradient', 30, 90);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'sample_authentic_dslr_capture.jpg', { type: 'image/jpeg' });
        resolve({
          file,
          name: 'sample_authentic_dslr_capture.jpg',
          size: blob.size,
          type: 'image/jpeg',
          mediaType: 'image',
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: 640, height: 480 },
          isPreset: true,
          presetDescription: 'Simulates natural camera capture with uniform noise distribution.',
        });
      }, 'image/jpeg', 0.95);

    } else if (type === 'manipulated') {
      // Background with low JPEG quality + spliced high-frequency pasted block
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 640, 480);

      // Background patterns
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      for (let i = 0; i < 640; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 480);
        ctx.stroke();
      }

      // Spliced composite patch with extreme sharp edges and no noise (ELA hotspot)
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(200, 150, 240, 180);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('SPLICED COMPOSITE', 220, 230);
      ctx.font = '14px sans-serif';
      ctx.fillText('High ELA Hotspot Region', 220, 260);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'sample_spliced_manipulation.jpg', { type: 'image/jpeg' });
        resolve({
          file,
          name: 'sample_spliced_manipulation.jpg',
          size: blob.size,
          type: 'image/jpeg',
          mediaType: 'image',
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: 640, height: 480 },
          isPreset: true,
          presetDescription: 'Contains a composite patch designed to trigger ELA and edge anomalies.',
        });
      }, 'image/jpeg', 0.85);

    } else if (type === 'synthetic') {
      // Hyper-smooth gradient with zero sensor noise and extreme color saturation
      const radGrad = ctx.createRadialGradient(320, 240, 10, 320, 240, 300);
      radGrad.addColorStop(0, '#06b6d4');
      radGrad.addColorStop(0.5, '#8b5cf6');
      radGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, 640, 480);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Sample: AI Diffusion Artifact Test', 30, 60);
      ctx.font = '16px sans-serif';
      ctx.fillText('Zero sensor noise floor & saturated chromaticity', 30, 90);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'sample_ai_synthetic_render.webp', { type: 'image/webp' });
        resolve({
          file,
          name: 'sample_ai_synthetic_render.webp',
          size: blob.size,
          type: 'image/webp',
          mediaType: 'image',
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: 640, height: 480 },
          isPreset: true,
          presetDescription: 'Simulates AI diffusion image with hyper-smooth noise and stripped camera metadata.',
        });
      }, 'image/webp', 0.90);

    } else {
      // Stripped metadata PNG
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 500, 350);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('[EXIF STRIPPED GRAPHIC]', 40, 80);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('PNG graphic without camera hardware tags.', 40, 120);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'sample_stripped_web_graphic.png', { type: 'image/png' });
        resolve({
          file,
          name: 'sample_stripped_web_graphic.png',
          size: blob.size,
          type: 'image/png',
          mediaType: 'image',
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: 500, height: 350 },
          isPreset: true,
          presetDescription: 'Clean web graphic with stripped EXIF headers.',
        });
      }, 'image/png');
    }
  });
}
