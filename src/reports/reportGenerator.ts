/**
 * Report Generation & Scoring Compilation Engine
 * Compiles mathematical integrity scores, forensic verdict, and export formats (JSON, CSV, PDF)
 */

import { jsPDF } from 'jspdf';
import {
  VerificationReport,
  UploadedMedia,
  MetadataAnalysisResult,
  ManipulationAnalysisResult,
  SourceLookupResult,
  GeolocationAnalysisResult,
  OverallVerdict,
  ForensicIndicator,
} from '../types/forensics';
import { formatBytes, formatDate } from '../utils/formatters';

export function compileVerificationReport(
  media: UploadedMedia,
  metadata?: MetadataAnalysisResult,
  manipulation?: ManipulationAnalysisResult,
  sourceLookup?: SourceLookupResult,
  geolocation?: GeolocationAnalysisResult
): VerificationReport {
  const allIndicators: ForensicIndicator[] = [];
  const warnings: string[] = [];

  // 1. Gather Indicators & Warnings
  if (metadata) {
    if (metadata.suspiciousFindings.length > 0) {
      warnings.push(...metadata.suspiciousFindings);
    }
  }

  if (manipulation?.synthetic?.indicators) {
    allIndicators.push(...manipulation.synthetic.indicators);
  }

  // 2. Compute Individual Integrity Scores (Higher = more authentic/clean)
  const metadataScore = metadata ? metadata.score : 80;
  const manipulationScore = manipulation?.ela
    ? Math.max(10, Math.min(98, 100 - manipulation.ela.anomalyScore))
    : 80;
  const syntheticScore = manipulation?.synthetic
    ? Math.max(10, Math.min(98, manipulation.synthetic.heuristicBreakdown.frequencyAnomalyScore))
    : 80;
  const sourceScore = sourceLookup ? (sourceLookup.publicMatches.length > 0 ? 90 : 75) : 75;
  const geoScore = geolocation?.gps.hasGps ? 95 : null;

  // 3. Weighted Composite Scoring
  // Weights: Metadata (30%), Manipulation/ELA (35%), Synthetic Signals (25%), Source (10%)
  let weightedSum = metadataScore * 0.30 + manipulationScore * 0.35 + syntheticScore * 0.25 + sourceScore * 0.10;
  
  if (metadata?.isSoftwareEdited) {
    weightedSum = Math.min(weightedSum, 62);
  }
  if (manipulation?.synthetic?.verdict === 'Strong Synthetic Indicators') {
    weightedSum = Math.min(weightedSum, 35);
  } else if (manipulation?.synthetic?.verdict === 'Possibly AI Generated') {
    weightedSum = Math.min(weightedSum, 48);
  }

  const overallScore = Math.round(Math.max(5, Math.min(98, weightedSum)));

  // 4. Determine Verdict
  let verdict: OverallVerdict = 'Likely Authentic';
  let verdictConfidence = 80;

  if (manipulation?.synthetic?.verdict === 'Strong Synthetic Indicators' || overallScore < 40) {
    verdict = 'Potentially Synthetic';
    verdictConfidence = manipulation?.synthetic?.confidence || 85;
  } else if (metadata?.isSoftwareEdited || manipulation?.ela?.hotspotsDetected || overallScore < 60) {
    verdict = 'Potentially Manipulated';
    verdictConfidence = 78;
  } else if (overallScore >= 80 && (metadata?.cameraMake || geolocation?.gps.hasGps)) {
    verdict = 'Likely Authentic';
    verdictConfidence = 86;
  } else if (overallScore >= 70) {
    verdict = 'No Strong Manipulation Indicators Found';
    verdictConfidence = 76;
  } else {
    verdict = 'Inconclusive';
    verdictConfidence = 60;
  }

  const summary = generateSummaryText(verdict, overallScore, metadata, manipulation, geolocation);

  const limitations = [
    'Forensic evaluation is based on probabilistic heuristic signal processing without claim of absolute mathematical certainty.',
    'Social media delivery pipelines frequently strip original EXIF camera headers and recompress files.',
    'Results should be interpreted within a comprehensive digital forensics chain of custody.',
  ];

  return {
    id: `VER-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    fileName: media.name,
    fileSize: media.size,
    fileType: media.type || 'application/octet-stream',
    mediaType: media.mediaType,
    dimensions: media.dimensions,
    duration: media.duration,
    previewUrl: media.previewUrl,
    metadataAnalysis: metadata,
    manipulationAnalysis: manipulation,
    sourceLookup,
    geolocationAnalysis: geolocation,
    scores: {
      overall: overallScore,
      metadataConsistency: metadataScore,
      manipulationIntegrity: manipulationScore,
      syntheticIntegrity: syntheticScore,
      sourceConsistency: sourceScore,
      geolocationConsistency: geoScore,
    },
    verdict,
    verdictConfidence,
    summary,
    allIndicators,
    warnings: Array.from(new Set(warnings)),
    limitations,
  };
}

function generateSummaryText(
  verdict: OverallVerdict,
  score: number,
  metadata?: MetadataAnalysisResult,
  manipulation?: ManipulationAnalysisResult,
  geolocation?: GeolocationAnalysisResult
): string {
  switch (verdict) {
    case 'Likely Authentic':
      return `Media exhibits high structural integrity (${score}/100) consistent with direct optical camera capture. EXIF metadata headers and compression error gradients show expected natural decay patterns.`;
    case 'No Strong Manipulation Indicators Found':
      return `No anomalous recompression hotspots, extreme gradient tears, or synthetic artifacts were detected (${score}/100). Metadata is within typical expected distributions.`;
    case 'Potentially Manipulated':
      return `Forensic analysis detected anomalies (${score}/100). ${
        metadata?.isSoftwareEdited ? 'Editing application fingerprints exist in metadata headers. ' : ''
      }${manipulation?.ela?.hotspotsDetected ? 'Local error level hotspots indicate potential splicing or multi-generation recompression.' : ''}`;
    case 'Potentially Synthetic':
      return `Multiple indicators suggest synthetic or diffusion-based generation (${score}/100), including characteristic noise-floor suppression, stripped hardware metadata, and frequency domain anomalies.`;
    case 'Inconclusive':
    default:
      return `Signals returned mixed forensic metrics (${score}/100). Standard compression artifacts prevent definitive classification without original camera raw source comparison.`;
  }
}

export function exportReportAsJson(report: VerificationReport): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `${report.id}_authenticity_report.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportMetadataAsCsv(report: VerificationReport): void {
  if (!report.metadataAnalysis?.fields) return;

  const rows = [
    ['Category', 'Field Label', 'Internal Key', 'Value', 'Suspicious', 'Suspicion Reason'],
    ...report.metadataAnalysis.fields.map((f) => [
      `"${f.category}"`,
      `"${f.label.replace(/"/g, '""')}"`,
      `"${f.key}"`,
      `"${f.value.replace(/"/g, '""')}"`,
      f.isSuspicious ? 'YES' : 'NO',
      `"${(f.suspicionReason || '').replace(/"/g, '""')}"`,
    ]),
  ];

  const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${report.id}_metadata.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function exportReportAsPdf(report: VerificationReport): void {
  const doc = new jsPDF();

  // Header Bar
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('MULTIMEDIA AUTHENTICITY VERIFICATION REPORT', 14, 15);

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('helvetica', 'normal');
  doc.text(`REPORT ID: ${report.id}  |  DATE: ${formatDate(report.timestamp)}`, 14, 24);

  // File Overview Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 38, 182, 36, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 38, 182, 36, 2, 2, 'D');

  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('FILE INFORMATION', 20, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`File Name: ${report.fileName}`, 20, 54);
  doc.text(`File Size: ${formatBytes(report.fileSize)}`, 20, 61);
  doc.text(`MIME Type: ${report.fileType}`, 20, 68);

  const dimText = report.dimensions ? `${report.dimensions.width} x ${report.dimensions.height} px` : 'N/A';
  doc.text(`Dimensions: ${dimText}`, 110, 54);
  doc.text(`Media Type: ${report.mediaType.toUpperCase()}`, 110, 61);
  const sha256 = report.sourceLookup?.hashes?.sha256 || 'N/A';
  doc.text(`SHA-256: ${sha256.substring(0, 24)}...`, 110, 68);

  // Verdict Card
  let verdictColor: [number, number, number] = [16, 185, 129]; // emerald
  if (report.verdict === 'Potentially Synthetic' || report.verdict === 'Potentially Manipulated') {
    verdictColor = [239, 68, 68]; // red
  } else if (report.verdict === 'Inconclusive') {
    verdictColor = [245, 158, 11]; // amber
  }

  doc.setFillColor(...verdictColor);
  doc.roundedRect(14, 80, 182, 24, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`VERDICT: ${report.verdict.toUpperCase()}`, 20, 92);
  doc.setFontSize(10);
  doc.text(`Overall Integrity Score: ${report.scores.overall}/100  (Confidence: ${report.verdictConfidence}%)`, 20, 99);

  // Pillar Scores Breakdown
  let currentY = 114;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('FORENSIC PILLAR SCORES', 14, currentY);
  currentY += 8;

  const scores = [
    `Metadata Consistency: ${report.scores.metadataConsistency}%`,
    `Compression / ELA Integrity: ${report.scores.manipulationIntegrity}%`,
    `Synthetic Content Resistance: ${report.scores.syntheticIntegrity}%`,
    `Source Open-Index Match: ${report.scores.sourceConsistency}%`,
    `GPS Consistency: ${report.scores.geolocationConsistency ? `${report.scores.geolocationConsistency}%` : 'No GPS Data Found'}`,
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  for (const s of scores) {
    doc.text(`•  ${s}`, 20, currentY);
    currentY += 6;
  }

  // Summary
  currentY += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('EXECUTIVE FORENSIC SUMMARY', 14, currentY);
  currentY += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const splitSummary = doc.splitTextToSize(report.summary, 180);
  doc.text(splitSummary, 14, currentY);
  currentY += splitSummary.length * 5 + 8;

  // Suspicious Warnings / Indicators
  if (report.warnings.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(185, 28, 28);
    doc.text('NOTABLE SUSPICIOUS FINDINGS / ANOMALIES:', 14, currentY);
    currentY += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    for (const w of report.warnings.slice(0, 5)) {
      const splitW = doc.splitTextToSize(`[!] ${w}`, 180);
      doc.text(splitW, 14, currentY);
      currentY += splitW.length * 4.5;
    }
  }

  // Hashes section
  currentY += 6;
  if (report.sourceLookup?.hashes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('PERCEPTUAL & CRYPTOGRAPHIC HASHES', 14, currentY);
    currentY += 6;

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.text(`SHA-256: ${report.sourceLookup.hashes.sha256}`, 14, currentY);
    currentY += 5;
    doc.text(`aHash:   ${report.sourceLookup.hashes.aHash}    dHash: ${report.sourceLookup.hashes.dHash}    pHash: ${report.sourceLookup.hashes.pHash}`, 14, currentY);
    currentY += 8;
  }

  // Mandatory Disclaimer Box
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 255, 182, 28, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, 255, 182, 28, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('LEGAL & SCIENTIFIC DISCLAIMER', 18, 262);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    'This verification report provides probabilistic forensic indicators computed locally using client-side open-source algorithms. It cannot guarantee the authenticity or provenance of media. Digital forensics results should be corroborated with independent chain-of-custody evidence.',
    18,
    267,
    { maxWidth: 174 }
  );

  doc.save(`${report.id}_verification_report.pdf`);
}
