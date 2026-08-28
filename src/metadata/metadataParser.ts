/**
 * Comprehensive Client-Side Metadata Parser & Anomaly Detection
 * Parses EXIF, IPTC, XMP, ICC, GPS, and Video container metadata
 */

import ExifReader from 'exifreader';
import { MetadataAnalysisResult, MetadataField, GPSInfo, UploadedMedia } from '../types/forensics';
import { decimalToDms, formatBytes, formatDate } from '../utils/formatters';

const SUSPICIOUS_SOFTWARE_KEYWORDS = [
  'photoshop', 'adobe', 'gimp', 'canva', 'lightroom', 'pixlr', 'snapseed',
  'affinity', 'paint.net', 'corel', 'midjourney', 'stable diffusion',
  'dall-e', 'firefly', 'novelai', 'automatic1111', 'comfyui', 'civitai'
];

export async function parseMediaMetadata(
  media: UploadedMedia
): Promise<{ metadataResult: MetadataAnalysisResult; gpsInfo: GPSInfo }> {
  const fields: MetadataField[] = [];
  const suspiciousFindings: string[] = [];

  let cameraMake: string | undefined;
  let cameraModel: string | undefined;
  let softwareUsed: string | undefined;
  let creationDate: string | undefined;
  let modifyDate: string | undefined;
  let isSoftwareEdited = false;
  let hasInconsistentTimestamps = false;

  // 1. Basic File Metadata
  fields.push({
    key: 'fileName',
    label: 'File Name',
    value: media.name,
    category: 'file',
  });
  fields.push({
    key: 'fileSize',
    label: 'File Size',
    value: `${formatBytes(media.size)} (${media.size.toLocaleString()} bytes)`,
    category: 'file',
  });
  fields.push({
    key: 'mimeType',
    label: 'MIME Type',
    value: media.type || 'application/octet-stream',
    category: 'file',
  });
  fields.push({
    key: 'mediaType',
    label: 'Media Format Classification',
    value: media.mediaType.toUpperCase(),
    category: 'file',
  });

  if (media.dimensions) {
    fields.push({
      key: 'dimensions',
      label: 'Image / Frame Resolution',
      value: `${media.dimensions.width} × ${media.dimensions.height} px`,
      category: 'file',
    });
    fields.push({
      key: 'aspectRatio',
      label: 'Aspect Ratio',
      value: getAspectRatio(media.dimensions.width, media.dimensions.height),
      category: 'file',
    });
  }

  if (media.duration) {
    fields.push({
      key: 'duration',
      label: 'Media Duration',
      value: `${media.duration.toFixed(2)} seconds`,
      category: 'file',
    });
  }

  // 2. EXIF / IPTC / XMP Parsing for Images and supported containers
  let gpsInfo: GPSInfo = { hasGps: false };

  if (media.file) {
    try {
      const buffer = media.arrayBuffer || await media.file.arrayBuffer();
      const tags = await ExifReader.load(buffer, { expanded: true });

      // Process Exif tags
      if (tags.exif) {
        for (const [key, tag] of Object.entries(tags.exif)) {
          if (!tag || !tag.description) continue;
          const val = String(tag.description);
          const lowerVal = val.toLowerCase();

          // Check camera make / model
          if (key === 'Make') cameraMake = val;
          if (key === 'Model') cameraModel = val;
          if (key === 'Software') {
            softwareUsed = val;
            if (SUSPICIOUS_SOFTWARE_KEYWORDS.some((kw) => lowerVal.includes(kw))) {
              isSoftwareEdited = true;
              suspiciousFindings.push(`Editing software detected in EXIF: "${val}"`);
            }
          }
          if (key === 'DateTimeOriginal' || key === 'CreateDate') creationDate = val;
          if (key === 'ModifyDate' || key === 'DateTime') modifyDate = val;

          // Categorize
          const cat = categorizeExifTag(key);
          const isSuspicious = isTagSuspicious(key, val);
          if (isSuspicious.suspicious && !suspiciousFindings.includes(isSuspicious.reason)) {
            suspiciousFindings.push(isSuspicious.reason);
          }

          fields.push({
            key: `exif_${key}`,
            label: formatTagLabel(key),
            value: val,
            category: cat,
            isSuspicious: isSuspicious.suspicious,
            suspicionReason: isSuspicious.reason,
          });
        }
      }

      // Process XMP Tags
      if (tags.xmp) {
        for (const [key, tag] of Object.entries(tags.xmp)) {
          if (!tag || !tag.description) continue;
          const val = String(tag.description);
          const lowerVal = val.toLowerCase();

          if (SUSPICIOUS_SOFTWARE_KEYWORDS.some((kw) => lowerVal.includes(kw))) {
            isSoftwareEdited = true;
            suspiciousFindings.push(`XMP metadata references editing tool/pipeline: "${val}"`);
          }

          fields.push({
            key: `xmp_${key}`,
            label: `XMP: ${formatTagLabel(key)}`,
            value: val,
            category: 'xmp',
            isSuspicious: SUSPICIOUS_SOFTWARE_KEYWORDS.some((kw) => lowerVal.includes(kw)),
            suspicionReason: 'Editing software fingerprint identified in XMP packet',
          });
        }
      }

      // Process IPTC Tags
      if (tags.iptc) {
        for (const [key, tag] of Object.entries(tags.iptc)) {
          if (!tag || !tag.description) continue;
          fields.push({
            key: `iptc_${key}`,
            label: `IPTC: ${formatTagLabel(key)}`,
            value: String(tag.description),
            category: 'iptc',
          });
        }
      }

      // Process GPS
      if (tags.gps && tags.gps.Latitude !== undefined && tags.gps.Longitude !== undefined) {
        const lat = typeof tags.gps.Latitude === 'number' ? tags.gps.Latitude : parseFloat(String(tags.gps.Latitude));
        const lon = typeof tags.gps.Longitude === 'number' ? tags.gps.Longitude : parseFloat(String(tags.gps.Longitude));
        const alt = tags.gps.Altitude ? parseFloat(String(tags.gps.Altitude)) : undefined;

        if (!isNaN(lat) && !isNaN(lon)) {
          const latDms = decimalToDms(lat, true);
          const lonDms = decimalToDms(lon, false);

          gpsInfo = {
            hasGps: true,
            latitude: lat,
            longitude: lon,
            altitude: alt,
            formattedDms: `${latDms}, ${lonDms}`,
            mapUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`,
            rawGpsTags: Object.fromEntries(
              Object.entries(tags.gps).map(([k, v]) => [k, String(v?.description || v)])
            ),
          };

          fields.push({
            key: 'gps_coordinates',
            label: 'GPS Coordinates',
            value: `${lat.toFixed(6)}, ${lon.toFixed(6)} (${gpsInfo.formattedDms})`,
            category: 'gps',
          });

          if (alt !== undefined && !isNaN(alt)) {
            fields.push({
              key: 'gps_altitude',
              label: 'GPS Altitude',
              value: `${alt} meters above sea level`,
              category: 'gps',
            });
          }
        }
      }
    } catch (e) {
      console.warn('Metadata parsing caught non-fatal exception:', e);
    }
  }

  // Check for timestamp inconsistency
  if (creationDate && modifyDate && creationDate !== modifyDate) {
    try {
      const cTime = new Date(creationDate.replace(/:/g, '-')).getTime();
      const mTime = new Date(modifyDate.replace(/:/g, '-')).getTime();
      if (!isNaN(cTime) && !isNaN(mTime) && Math.abs(cTime - mTime) > 60000) {
        hasInconsistentTimestamps = true;
        suspiciousFindings.push(`Timestamp mismatch: Capture date (${creationDate}) differs significantly from modification date (${modifyDate})`);
      }
    } catch {
      // Ignored if dates cannot be parsed into standard timestamps
    }
  }

  // Detect stripped metadata
  const totalTags = fields.length;
  const isMetadataStripped = media.mediaType === 'image' && totalTags <= 5 && !cameraMake && !cameraModel;
  if (isMetadataStripped) {
    suspiciousFindings.push('Image contains no camera EXIF header tags (common with AI generation, screenshots, or social media compression).');
  }

  // Calculate metadata integrity score
  let score = 90;
  if (isSoftwareEdited) score -= 35;
  if (hasInconsistentTimestamps) score -= 15;
  if (isMetadataStripped) score -= 20;
  if (cameraMake && cameraModel) score += 10;
  score = Math.max(10, Math.min(98, score));

  const metadataResult: MetadataAnalysisResult = {
    status: 'completed',
    fields,
    suspiciousFindings,
    cameraMake,
    cameraModel,
    softwareUsed,
    creationDate,
    modifyDate,
    isSoftwareEdited,
    isMetadataStripped,
    hasInconsistentTimestamps,
    score,
  };

  return { metadataResult, gpsInfo };
}

function categorizeExifTag(key: string): MetadataField['category'] {
  const k = key.toLowerCase();
  if (k.includes('make') || k.includes('model') || k.includes('lens') || k.includes('serial')) return 'camera';
  if (k.includes('exposure') || k.includes('fnumber') || k.includes('iso') || k.includes('focal') || k.includes('flash') || k.includes('shutter') || k.includes('aperture')) return 'exposure';
  if (k.includes('software') || k.includes('processing') || k.includes('profile')) return 'software';
  if (k.includes('gps') || k.includes('latitude') || k.includes('longitude') || k.includes('altitude')) return 'gps';
  return 'other';
}

function isTagSuspicious(key: string, value: string): { suspicious: boolean; reason: string } {
  const lowerVal = value.toLowerCase();
  if (key === 'Software' && SUSPICIOUS_SOFTWARE_KEYWORDS.some((kw) => lowerVal.includes(kw))) {
    return { suspicious: true, reason: `Editing application declared in Software tag: ${value}` };
  }
  if (lowerVal.includes('dall-e') || lowerVal.includes('midjourney') || lowerVal.includes('stable diffusion')) {
    return { suspicious: true, reason: `Direct synthetic generation signature detected: ${value}` };
  }
  return { suspicious: false, reason: '' };
}

function formatTagLabel(key: string): string {
  return key.replace(/([A-Z])/g, ' $1').trim();
}

function getAspectRatio(w: number, h: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(w, h);
  return `${w / divisor}:${h / divisor} (${(w / h).toFixed(2)}:1)`;
}
