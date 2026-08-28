/**
 * Transparent Forensic Heuristic Engine for AI & Synthetic Content Detection
 * Computes deterministic probabilistic scores from observable signal properties
 */

import { ForensicIndicator, SyntheticDetectionResult, ELAResult, NoiseAnalysisResult, EdgeAnalysisResult, ColorAnalysisResult, ResamplingResult } from '../types/forensics';

interface HeuristicInputs {
  ela?: ELAResult;
  noise?: NoiseAnalysisResult;
  edge?: EdgeAnalysisResult;
  color?: ColorAnalysisResult;
  resampling?: ResamplingResult;
  isMetadataStripped?: boolean;
  isSoftwareEdited?: boolean;
  softwareUsed?: string;
  hasCameraTags?: boolean;
}

export function evaluateSyntheticIndicators(inputs: HeuristicInputs): SyntheticDetectionResult {
  const indicators: ForensicIndicator[] = [];

  let syntheticPoints = 0; // Higher = more synthetic / AI indicators
  let totalWeight = 0;

  // 1. Noise Uniformity vs Artificial Smoothing
  // Natural cameras have uniform sensor noise. Diffusion models often have unnaturally smooth skin/background with no grain or sudden frequency loss.
  let noiseScore = 80;
  if (inputs.noise) {
    if (inputs.noise.globalNoiseLevel < 1.2) {
      // Extremely low noise (characteristic of AI rendering or heavy denoising filters)
      syntheticPoints += 25;
      noiseScore = 40;
      indicators.push({
        id: 'ind_noise_smoothness',
        name: 'Hyper-Smooth Noise Floor',
        category: 'noise',
        severity: 'medium',
        score: 45,
        description: 'Image exhibits an unnaturally low sensor noise floor (characteristic of AI generation or aggressive cartoon/denoise filtering).',
        technique: 'High-Pass Laplacian Noise Filtering',
      });
    } else if (inputs.noise.isInconsistent) {
      syntheticPoints += 30;
      noiseScore = 45;
      indicators.push({
        id: 'ind_noise_variance',
        name: 'Regional Noise Inconsistency',
        category: 'noise',
        severity: 'high',
        score: 40,
        description: 'Significant disparity in noise standard deviation across different regions, indicating local inpainting, cloning, or splicing.',
        technique: 'Regional Noise Variance Matrix',
      });
    } else {
      indicators.push({
        id: 'ind_noise_clean',
        name: 'Uniform Sensor Noise Pattern',
        category: 'noise',
        severity: 'clean',
        score: 90,
        description: 'Noise distribution is spatially homogeneous across the image frame, consistent with natural optical sensor capture.',
        technique: 'High-Pass Noise Analysis',
      });
    }
    totalWeight += 25;
  }

  // 2. Error Level Analysis Hotspots
  let elaScore = 85;
  if (inputs.ela) {
    if (inputs.ela.hotspotsDetected) {
      syntheticPoints += 35;
      elaScore = 35;
      indicators.push({
        id: 'ind_ela_hotspots',
        name: 'Compression Error Hotspots',
        category: 'compression',
        severity: 'high',
        score: 35,
        description: 'Localized regions recompress at dramatically different error rates than surrounding areas, indicating spliced objects or composite layers.',
        technique: 'Error Level Analysis (ELA)',
      });
    } else if (inputs.ela.anomalyScore > 60) {
      syntheticPoints += 20;
      elaScore = 55;
      indicators.push({
        id: 'ind_ela_variance',
        name: 'Elevated Recompression Variance',
        category: 'compression',
        severity: 'medium',
        score: 55,
        description: 'High error variance observed during recompression cycle.',
        technique: 'Error Level Analysis (ELA)',
      });
    } else {
      indicators.push({
        id: 'ind_ela_clean',
        name: 'Uniform Compression Decay',
        category: 'compression',
        severity: 'clean',
        score: 88,
        description: 'Recompression error levels decay evenly across all grid partitions.',
        technique: 'Error Level Analysis (ELA)',
      });
    }
    totalWeight += 25;
  }

  // 3. Metadata Signatures
  let metadataPenalty = 0;
  if (inputs.isSoftwareEdited) {
    syntheticPoints += 20;
    metadataPenalty = 40;
    indicators.push({
      id: 'ind_software_tag',
      name: 'Editing Pipeline / Software Fingerprint',
      category: 'metadata',
      severity: 'high',
      score: 30,
      description: `EXIF/XMP headers contain known editing software signature: "${inputs.softwareUsed || 'Editor'}"`,
      technique: 'EXIF / XMP Parser',
    });
  } else if (inputs.isMetadataStripped) {
    syntheticPoints += 15;
    metadataPenalty = 25;
    indicators.push({
      id: 'ind_stripped_meta',
      name: 'Absence of Hardware Camera Tags',
      category: 'metadata',
      severity: 'medium',
      score: 55,
      description: 'Image lacks standard hardware camera capture metadata (Make, Model, Exposure, ISO). Often seen in AI generation or web-saved images.',
      technique: 'Metadata Header Inspection',
    });
  } else if (inputs.hasCameraTags) {
    indicators.push({
      id: 'ind_camera_tags',
      name: 'Hardware Camera Tags Present',
      category: 'metadata',
      severity: 'clean',
      score: 95,
      description: 'Valid camera hardware metadata (Make, Model, Lens, ISO) recorded in EXIF header.',
      technique: 'EXIF Parser',
    });
  }
  totalWeight += 20;

  // 4. Edge Coherence & Resampling
  let edgeScore = 80;
  if (inputs.edge?.sharpTransitionsDetected) {
    syntheticPoints += 15;
    edgeScore = 50;
    indicators.push({
      id: 'ind_edge_discontinuity',
      name: 'Abrupt Boundary Gradients',
      category: 'edge',
      severity: 'medium',
      score: 50,
      description: 'High concentration of extreme Sobel gradient magnitudes, typical of pasted boundaries or sharp vector rendering.',
      technique: 'Sobel Gradient Operator',
    });
  }
  if (inputs.resampling?.detected) {
    syntheticPoints += 15;
    indicators.push({
      id: 'ind_resampling',
      name: 'Periodic Interpolation Artifacts',
      category: 'compression',
      severity: 'medium',
      score: 50,
      description: 'Periodic derivative peaks detected, indicative of geometric resampling, scaling, or super-resolution.',
      technique: 'Laplacian Derivative Periodicity',
    });
  }
  totalWeight += 20;

  // 5. Compute Verdict & Confidence
  const syntheticRatio = totalWeight > 0 ? (syntheticPoints / totalWeight) : 0;
  let verdict: SyntheticDetectionResult['verdict'] = 'Likely Natural';
  let confidence = 75;

  if (syntheticRatio >= 0.70) {
    verdict = 'Strong Synthetic Indicators';
    confidence = Math.round(75 + syntheticRatio * 20);
  } else if (syntheticRatio >= 0.45) {
    verdict = 'Possibly AI Generated';
    confidence = Math.round(65 + syntheticRatio * 20);
  } else if (syntheticRatio >= 0.25) {
    verdict = 'Possibly Edited';
    confidence = Math.round(60 + syntheticRatio * 20);
  } else if (syntheticRatio < 0.15 && inputs.hasCameraTags) {
    verdict = 'Likely Natural';
    confidence = 88;
  } else {
    verdict = 'Likely Natural';
    confidence = 72;
  }

  const limitations = [
    'Analysis is performed via client-side deterministic image processing heuristics.',
    'Social media compression (e.g. WhatsApp, Twitter/X) automatically strips camera EXIF metadata and re-encodes JPEGs, which can cause false positives for metadata absence.',
    'Modern diffusion models (e.g. Flux, SDXL, Midjourney v6) produce increasingly coherent high-frequency noise that may evade purely spatial frequency heuristics.',
    'Authenticity verdict is probabilistic and must be corroborated with origin context and forensic chain of custody.',
  ];

  return {
    status: 'completed',
    verdict,
    confidence: Math.min(96, Math.max(50, confidence)),
    indicators,
    heuristicBreakdown: {
      frequencyAnomalyScore: 100 - Math.round(syntheticRatio * 80),
      colorDistributionAnomalyScore: inputs.color?.chrominanceAnomalyScore || 80,
      noiseUniformityScore: inputs.noise?.noiseUniformityScore || 80,
      metadataMissingPenalty: metadataPenalty,
      edgeSmoothnessScore: edgeScore,
      compressionArtifactsScore: elaScore,
    },
    limitations,
  };
}
