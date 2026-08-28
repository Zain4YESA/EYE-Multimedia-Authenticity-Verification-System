/**
 * Geolocation & Spatial Metadata Inspector
 * EXIF GPS Extraction, OpenStreetMap Leaflet display, and Privacy-Preserving Reverse Geocoding
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Globe, 
  ExternalLink, 
  ShieldAlert, 
  CheckCircle2, 
  Navigation, 
  Lock,
  Search
} from 'lucide-react';
import L from 'leaflet';
import { GeolocationAnalysisResult, UploadedMedia } from '../types/forensics';
import { reverseGeocodeOsm } from '../geolocation/geoParser';

interface GeolocationViewProps {
  geoResult: GeolocationAnalysisResult | null;
  media: UploadedMedia | null;
}

export const GeolocationView: React.FC<GeolocationViewProps> = ({
  geoResult,
  media,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [userConsentGeocode, setUserConsentGeocode] = useState(false);
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [geocodingLoading, setGeocodingLoading] = useState(false);

  const gps = geoResult?.gps;
  const hasGps = gps?.hasGps && gps.latitude !== undefined && gps.longitude !== undefined;

  useEffect(() => {
    if (!hasGps || !mapContainerRef.current || !gps.latitude || !gps.longitude) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    try {
      const map = L.map(mapContainerRef.current, {
        center: [gps.latitude, gps.longitude],
        zoom: 14,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Custom marker icon
      const marker = L.marker([gps.latitude, gps.longitude]).addTo(map);
      marker.bindPopup(`<b>Extracted GPS Coordinate</b><br>${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`).openPopup();

      mapInstanceRef.current = map;
    } catch (e) {
      console.warn('Leaflet map init warning:', e);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [hasGps, gps?.latitude, gps?.longitude]);

  const handleFetchAddress = async () => {
    if (!gps?.latitude || !gps?.longitude) return;
    setGeocodingLoading(true);
    setUserConsentGeocode(true);
    const res = await reverseGeocodeOsm(gps.latitude, gps.longitude, true);
    setGeocodingLoading(false);
    if (res.address) {
      setResolvedAddress(res.address);
    }
  };

  if (!geoResult) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/30 p-12 text-center">
        <MapPin className="h-12 w-12 text-slate-600 mb-3" />
        <h3 className="text-sm font-bold text-slate-300">No Geolocation Analysis Run</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Run the Geolocation module from the Dashboard to extract spatial coordinate tags.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          Geolocation & Spatial Metadata
          <span className="rounded bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 text-xs font-mono text-cyan-400">
            {hasGps ? 'GPS Tags Recorded' : 'No GPS Data Found'}
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Extracts latitude, longitude, and altitude embedded within camera hardware EXIF tags.
        </p>
      </div>

      {hasGps && gps ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Viewer Card */}
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" />
                OpenStreetMap Spatial Coordinate Render
              </span>
              <a
                href={gps.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 transition-colors"
              >
                <span>Open in OpenStreetMap</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Leaflet Container */}
            <div
              ref={mapContainerRef}
              className="h-[360px] w-full rounded-lg border border-slate-800 overflow-hidden z-10"
            />

            <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>Tiles rendered via public OpenStreetMap infrastructure</span>
              <span>Zero tracking / Zero paid map APIs</span>
            </div>
          </div>

          {/* GPS Coordinates HUD & Reverse Geocode */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Spatial Coordinate Metrics
              </h3>

              <div className="space-y-3 font-mono text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <span className="text-slate-500 text-[10px]">DECIMAL COORDINATES</span>
                  <p className="font-bold text-cyan-300 text-sm mt-0.5">
                    {gps.latitude?.toFixed(6)}, {gps.longitude?.toFixed(6)}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <span className="text-slate-500 text-[10px]">DMS (DEGREES/MINUTES/SECONDS)</span>
                  <p className="font-bold text-slate-200 text-xs mt-0.5">
                    {gps.formattedDms}
                  </p>
                </div>

                {gps.altitude !== undefined && (
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                    <span className="text-slate-500 text-[10px]">ELEVATION / ALTITUDE</span>
                    <p className="font-bold text-slate-200 text-xs mt-0.5">
                      {gps.altitude} meters above sea level
                    </p>
                  </div>
                )}
              </div>

              {/* Privacy Warning & Reverse Geocode Button */}
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Lock className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Reverse Geocoding (Nominatim)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  By default, coordinates stay purely offline in your browser. You can optionally request an address lookup via OpenStreetMap Nominatim.
                </p>

                {resolvedAddress ? (
                  <div className="rounded border border-cyan-500/30 bg-cyan-950/20 p-2 text-xs font-medium text-cyan-200">
                    {resolvedAddress}
                  </div>
                ) : (
                  <button
                    onClick={handleFetchAddress}
                    disabled={geocodingLoading}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-all disabled:opacity-40"
                  >
                    <Search className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{geocodingLoading ? 'Resolving Address...' : 'Resolve City & Address'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-mono">
              GPS tags originate directly from camera hardware receiver.
            </div>
          </div>
        </div>
      ) : (
        /* Empty Safe State when No GPS Found */
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 text-slate-500">
            <MapPin className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">No Location Data Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              This media file does not contain embedded EXIF GPS latitude or longitude tags.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 max-w-lg mx-auto text-left text-xs text-slate-400 leading-relaxed space-y-2">
            <p className="font-semibold text-slate-300">Forensic Context on Missing GPS:</p>
            <p>
              The absence of GPS data is <strong className="text-slate-200">normal and not evidence of manipulation</strong>. Most social media platforms (WhatsApp, X, Facebook, Instagram), messaging apps, and screenshot tools automatically strip GPS coordinates for user privacy.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
