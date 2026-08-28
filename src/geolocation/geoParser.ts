/**
 * Geolocation & OpenStreetMap Reverse Geocoding Engine
 * 100% Free, Zero API Keys, Privacy-Preserving
 */

import { GPSInfo } from '../types/forensics';

export async function reverseGeocodeOsm(
  lat: number,
  lon: number,
  userConsent = false
): Promise<{ address?: string; rawOsm?: Record<string, unknown>; error?: string }> {
  if (!userConsent) {
    return { error: 'External geocoding lookup requires user privacy confirmation.' };
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Multimedia-Authenticity-Verification-System-OpenSource',
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      return { error: `OpenStreetMap service returned status ${res.status}` };
    }

    const data = await res.json();
    return {
      address: data.display_name,
      rawOsm: data.address,
    };
  } catch (err) {
    return { error: 'Failed to contact open Nominatim server. Offline coordinate view active.' };
  }
}

export function formatGpsCoordinates(gps: GPSInfo): string {
  if (!gps.hasGps || gps.latitude === undefined || gps.longitude === undefined) {
    return 'No Location Data Found';
  }
  return `${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`;
}
