/// <reference types="google.maps" />
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Bike,
  Home,
  LocateFixed,
  Navigation,
  Radio,
  RefreshCw,
  Store,
} from 'lucide-react';
import { GeoPoint, LiveGpsState } from '../types';

export interface RouteMetrics {
  distanceMeters: number;
  durationMillis: number;
}

interface LiveDeliveryMapProps {
  orderId: string;
  stage: 1 | 2 | 3 | 4;
  addressLabel: string;
  addressStreet: string;
  fallbackCoords?: GeoPoint;
  liveGps: LiveGpsState;
  isDark: boolean;
  onConnectGps: () => void;
  onDisconnectGps: () => void;
  onRouteMetricsChange?: (metrics: RouteMetrics | null) => void;
}

const MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';

const DEFAULT_DEST: GeoPoint = { lat: 12.9716, lng: 77.6412 };

function interpolatePoint(start: GeoPoint, end: GeoPoint, t: number): GeoPoint {
  return {
    lat: start.lat + (end.lat - start.lat) * t,
    lng: start.lng + (end.lng - start.lng) * t,
  };
}

function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as {
    status?: string | number;
    code?: string | number;
    message?: string;
  };
  const statusStr = String(e.status ?? e.code ?? '').toUpperCase();
  const msgStr = String(e.message ?? '').toUpperCase();
  return (
    statusStr === '429' ||
    statusStr === 'RESOURCE_EXHAUSTED' ||
    statusStr === 'OVER_QUERY_LIMIT' ||
    msgStr.includes('429') ||
    msgStr.includes('RESOURCE_EXHAUSTED') ||
    msgStr.includes('OVER_QUERY_LIMIT') ||
    msgStr.includes('QUOTA')
  );
}

interface RouteAndAccuracyOverlayProps {
  origin: GeoPoint;
  destination: GeoPoint;
  gpsAccuracyMeters: number | null;
  gpsConnected: boolean;
  isDark: boolean;
  onPathChange: (path: GeoPoint[]) => void;
  onMetricsChange?: (metrics: RouteMetrics | null) => void;
}

const RouteAndAccuracyOverlay: React.FC<RouteAndAccuracyOverlayProps> = ({
  origin,
  destination,
  gpsAccuracyMeters,
  gpsConnected,
  isDark,
  onPathChange,
  onMetricsChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const circleRef = useRef<google.maps.Circle | null>(null);

  // Draw live GPS accuracy halo circle around customer's real GPS position
  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setMap(null);
      circleRef.current = null;
    }

    if (!map || !gpsConnected || !gpsAccuracyMeters || typeof google === 'undefined') {
      return;
    }

    const circle = new google.maps.Circle({
      map,
      center: destination,
      radius: Math.min(Math.max(gpsAccuracyMeters, 15), 500),
      strokeColor: '#006491',
      strokeOpacity: 0.65,
      strokeWeight: 1.5,
      fillColor: '#0078ae',
      fillOpacity: 0.14,
      clickable: false,
    });
    circleRef.current = circle;

    return () => {
      circle.setMap(null);
      if (circleRef.current === circle) {
        circleRef.current = null;
      }
    };
  }, [map, destination.lat, destination.lng, gpsAccuracyMeters, gpsConnected]);

  // Compute driving route via modern Maps JS Routes SDK (Route.computeRoutes)
  useEffect(() => {
    if (!map || !routesLib || typeof google === 'undefined') return;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    const request = {
      origin: { lat: origin.lat, lng: origin.lng },
      destination: { lat: destination.lat, lng: destination.lng },
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
    };

    const routeClass = routesLib.Route as unknown as {
      computeRoutes: (req: typeof request) => Promise<{ routes?: Array<Record<string, unknown>> }>;
    };

    routeClass
      .computeRoutes(request)
      .then((response) => {
        if (cancelled) return;
        const routes = response?.routes;
        const primaryRoute = routes?.[0] as
          | {
              createPolylines?: () => google.maps.Polyline[];
              viewport?: google.maps.LatLngBounds | google.maps.LatLngBoundsLiteral;
              distanceMeters?: number;
              durationMillis?: number;
              path?: google.maps.LatLng[];
            }
          | undefined;

        if (!primaryRoute) {
          onPathChange([origin, destination]);
          onMetricsChange?.({
            distanceMeters: Math.round(haversineMeters(origin, destination) * 1.25),
            durationMillis: 7 * 60 * 1000,
          });
          return;
        }

        const created =
          typeof primaryRoute.createPolylines === 'function'
            ? primaryRoute.createPolylines()
            : [];

        const collectedPoints: GeoPoint[] = [];

        if (created.length > 0) {
          created.forEach((polyline) => {
            polyline.setOptions({
              strokeColor: isDark ? '#38bdf8' : '#006491',
              strokeOpacity: 0.92,
              strokeWeight: 5,
            });
            polyline.setMap(map);
            const pts = polyline.getPath()?.getArray() ?? [];
            pts.forEach((pt) => {
              collectedPoints.push({ lat: pt.lat(), lng: pt.lng() });
            });
          });
          polylinesRef.current = created;
        } else {
          const fallbackPoly = new google.maps.Polyline({
            path: [origin, destination],
            geodesic: true,
            strokeColor: isDark ? '#38bdf8' : '#006491',
            strokeOpacity: 0.85,
            strokeWeight: 4,
            map,
          });
          polylinesRef.current = [fallbackPoly];
          collectedPoints.push(origin, destination);
        }

        onPathChange(
          collectedPoints.length >= 2 ? collectedPoints : [origin, destination]
        );

        const distanceMeters =
          typeof primaryRoute.distanceMeters === 'number' &&
          primaryRoute.distanceMeters > 0
            ? primaryRoute.distanceMeters
            : Math.round(haversineMeters(origin, destination) * 1.25);
        const durationMillis =
          typeof primaryRoute.durationMillis === 'number' &&
          primaryRoute.durationMillis > 0
            ? primaryRoute.durationMillis
            : Math.max(4, Math.round((distanceMeters / 450) * 60)) * 1000;

        onMetricsChange?.({ distanceMeters, durationMillis });

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 44);
        } else {
          const bounds = new google.maps.LatLngBounds();
          bounds.extend(origin);
          bounds.extend(destination);
          map.fitBounds(bounds, 48);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        // Render clean geodesic fallback polyline so tracker always remains useful
        const fallbackPoly = new google.maps.Polyline({
          path: [origin, destination],
          geodesic: true,
          strokeColor: isDark ? '#38bdf8' : '#006491',
          strokeOpacity: 0.8,
          strokeWeight: 4,
          map,
        });
        polylinesRef.current = [fallbackPoly];
        onPathChange([origin, destination]);
        const estMeters = Math.round(haversineMeters(origin, destination) * 1.25);
        onMetricsChange?.({
          distanceMeters: estMeters,
          durationMillis: Math.max(240000, Math.round((estMeters / 7.5) * 1000)),
        });
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, 48);
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [
    map,
    routesLib,
    origin.lat,
    origin.lng,
    destination.lat,
    destination.lng,
    isDark,
  ]);

  return null;
};

interface InnerGoogleMapProps {
  orderId: string;
  stage: 1 | 2 | 3 | 4;
  addressLabel: string;
  addressStreet: string;
  kitchenCoords: GeoPoint;
  destCoords: GeoPoint;
  liveGps: LiveGpsState;
  isDark: boolean;
  onRouteMetricsChange?: (metrics: RouteMetrics | null) => void;
}

const InnerGoogleMap: React.FC<InnerGoogleMapProps> = ({
  orderId,
  stage,
  addressLabel,
  addressStreet,
  kitchenCoords,
  destCoords,
  liveGps,
  isDark,
  onRouteMetricsChange,
}) => {
  const status = useApiLoadingStatus();
  const map = useMap();
  const [routePath, setRoutePath] = useState<GeoPoint[]>([
    kitchenCoords,
    destCoords,
  ]);
  const [selectedMarker, setSelectedMarker] = useState<
    null | 'kitchen' | 'rider' | 'dest'
  >(null);

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [status]);

  const riderCoords: GeoPoint = useMemo(() => {
    if (stage === 4) return destCoords;
    if (stage <= 2) return kitchenCoords;
    if (routePath.length >= 2) {
      const idx = Math.min(
        routePath.length - 1,
        Math.max(1, Math.floor(routePath.length * 0.62))
      );
      return routePath[idx];
    }
    return interpolatePoint(kitchenCoords, destCoords, 0.62);
  }, [stage, kitchenCoords, destCoords, routePath]);

  const handleRecenter = () => {
    if (!map || typeof google === 'undefined') return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(kitchenCoords);
    bounds.extend(destCoords);
    bounds.extend(riderCoords);
    map.fitBounds(bounds, 48);
  };

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="w-full h-72 sm:h-80 rounded-xl bg-[#e9edff] dark:bg-[#0d131f] border border-black/10 dark:border-[#2A3347] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#1E293B] text-xs font-bold text-[#004b6e] dark:text-[#8cceff]">
            <Radio className="w-3.5 h-3.5 text-[#006c47] dark:text-emerald-400" />
            <span>GPS Telemetry Active</span>
          </span>
          <span className="text-[11px] font-mono text-[#40484e] dark:text-[#94A3B8] tabular-nums">
            #{orderId}
          </span>
        </div>

        <div className="space-y-1.5 text-center px-2">
          <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
            Map tiles unavailable — live GPS coordinates active
          </p>
          <p className="text-xs font-mono text-[#006491] dark:text-[#8cceff] tabular-nums">
            Dest: {destCoords.lat.toFixed(5)}°, {destCoords.lng.toFixed(5)}°
            {liveGps.accuracy ? ` (±${Math.round(liveGps.accuracy)}m)` : ''}
          </p>
          <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
            {addressLabel} · {addressStreet}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#40484e] dark:text-[#94A3B8] border-t border-black/5 dark:border-[#2A3347] pt-2">
          <span>Hub: {kitchenCoords.lat.toFixed(4)}°, {kitchenCoords.lng.toFixed(4)}°</span>
          <span>
            Stage {stage}/4
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-black/10 dark:border-[#2A3347] bg-[#e1e8fd] dark:bg-[#0a0e18]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        colorScheme={isDark ? 'DARK' : 'LIGHT'}
        defaultCenter={destCoords}
        defaultZoom={14}
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <RouteAndAccuracyOverlay
          origin={kitchenCoords}
          destination={destCoords}
          gpsAccuracyMeters={liveGps.accuracy}
          gpsConnected={liveGps.status === 'connected'}
          isDark={isDark}
          onPathChange={setRoutePath}
          onMetricsChange={onRouteMetricsChange}
        />

        {/* Kitchen Hub Marker */}
        <AdvancedMarker
          position={kitchenCoords}
          title="Domino's Kitchen Hub"
          onClick={() => setSelectedMarker('kitchen')}
        >
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#004b6e] text-white text-[11px] font-extrabold shadow-lg border-2 border-white">
            <Store className="w-3.5 h-3.5" />
            <span>Kitchen</span>
          </div>
        </AdvancedMarker>

        {/* Delivery Rider Marker */}
        <AdvancedMarker
          position={riderCoords}
          title="Rider Alex Johnson"
          onClick={() => setSelectedMarker('rider')}
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#bb0027] text-white shadow-xl border-2 border-white">
            <Bike className="w-5 h-5" />
            {stage === 3 && (
              <span className="absolute -inset-1 rounded-full border-2 border-[#bb0027] animate-ping opacity-50" />
            )}
          </div>
        </AdvancedMarker>

        {/* Customer Real GPS / Drop-off Marker */}
        <AdvancedMarker
          position={destCoords}
          title={
            liveGps.status === 'connected'
              ? 'Your Real-Time GPS Position'
              : addressLabel
          }
          onClick={() => setSelectedMarker('dest')}
        >
          <Pin
            background={liveGps.status === 'connected' ? '#006c47' : '#e51a38'}
            borderColor="#ffffff"
            glyphColor="#ffffff"
          />
        </AdvancedMarker>

        {selectedMarker === 'kitchen' && (
          <InfoWindow
            position={kitchenCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="text-xs text-slate-900 p-0.5 max-w-[200px]">
              <p className="font-bold">Domino&apos;s Dispatch Kitchen</p>
              <p className="text-slate-600 mt-0.5">
                {kitchenCoords.lat.toFixed(5)}°, {kitchenCoords.lng.toFixed(5)}°
              </p>
            </div>
          </InfoWindow>
        )}

        {selectedMarker === 'rider' && (
          <InfoWindow
            position={riderCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="text-xs text-slate-900 p-0.5 max-w-[200px]">
              <p className="font-bold">Alex Johnson · Delivery Valet</p>
              <p className="text-slate-600 mt-0.5">
                {stage <= 2
                  ? 'Picking up hot order at kitchen'
                  : stage === 3
                    ? 'En route along active delivery corridor'
                    : 'Arrived at destination'}
              </p>
            </div>
          </InfoWindow>
        )}

        {selectedMarker === 'dest' && (
          <InfoWindow
            position={destCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="text-xs text-slate-900 p-0.5 max-w-[220px]">
              <p className="font-bold flex items-center gap-1">
                <Home className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {liveGps.status === 'connected'
                    ? 'Your Live GPS Drop-off'
                    : addressLabel}
                </span>
              </p>
              <p className="text-slate-600 mt-0.5">{addressStreet}</p>
              <p className="font-mono text-[11px] text-slate-700 mt-1">
                {destCoords.lat.toFixed(5)}°, {destCoords.lng.toFixed(5)}°
                {liveGps.accuracy ? ` (±${Math.round(liveGps.accuracy)}m)` : ''}
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top-left live GPS status chip */}
      <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#171B26]/95 backdrop-blur-md border border-black/10 dark:border-[#2A3347] shadow-sm">
          <span
            className={`w-2 h-2 rounded-full ${
              liveGps.status === 'connected'
                ? 'bg-[#006c47] dark:bg-emerald-400 animate-pulse'
                : 'bg-[#bb0027] dark:bg-[#d6042f]'
            }`}
          />
          <span className="text-[11px] font-bold text-[#141b2b] dark:text-[#F8FAFC] tabular-nums">
            {liveGps.status === 'connected' && liveGps.accuracy !== null
              ? `Real GPS ±${Math.round(liveGps.accuracy)}m`
              : stage === 4
                ? 'Arrived at Pin'
                : stage === 3
                  ? 'Rider En Route'
                  : 'Hub Dispatch Ready'}
          </span>
        </div>
      </div>

      {/* Bottom-right recenter button */}
      <button
        type="button"
        onClick={handleRecenter}
        aria-label="Recenter delivery map"
        className="absolute bottom-2.5 right-12 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/95 dark:bg-[#171B26]/95 border border-black/10 dark:border-[#2A3347] text-[11px] font-bold text-[#004b6e] dark:text-[#8cceff] shadow-md hover:bg-[#f1f3ff] dark:hover:bg-[#1E293B] transition-colors"
      >
        <Navigation className="w-3 h-3" />
        <span>Fit Route</span>
      </button>
    </div>
  );
};

export const LiveDeliveryMap: React.FC<LiveDeliveryMapProps> = ({
  orderId,
  stage,
  addressLabel,
  addressStreet,
  fallbackCoords,
  liveGps,
  isDark,
  onConnectGps,
  onDisconnectGps,
  onRouteMetricsChange,
}) => {
  const destCoords: GeoPoint = useMemo(() => {
    if (
      liveGps.status === 'connected' &&
      liveGps.lat !== null &&
      liveGps.lng !== null
    ) {
      return { lat: liveGps.lat, lng: liveGps.lng };
    }
    return fallbackCoords ?? DEFAULT_DEST;
  }, [liveGps.status, liveGps.lat, liveGps.lng, fallbackCoords]);

  // Anchor the nearby dispatch kitchen ~1.3 km from destination so Routes API works anywhere
  const kitchenCoords: GeoPoint = useMemo(() => {
    return {
      lat: Number((destCoords.lat - 0.0085).toFixed(6)),
      lng: Number((destCoords.lng - 0.0105).toFixed(6)),
    };
  }, [destCoords.lat, destCoords.lng]);

  const straightKm = (haversineMeters(kitchenCoords, destCoords) / 1000).toFixed(2);

  return (
    <div className="space-y-2.5 mb-3.5">
      {MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} libraries={['routes', 'marker']}>
          <InnerGoogleMap
            orderId={orderId}
            stage={stage}
            addressLabel={addressLabel}
            addressStreet={addressStreet}
            kitchenCoords={kitchenCoords}
            destCoords={destCoords}
            liveGps={liveGps}
            isDark={isDark}
            onRouteMetricsChange={onRouteMetricsChange}
          />
        </APIProvider>
      ) : (
        <div className="w-full h-72 sm:h-80 rounded-xl bg-[#e9edff] dark:bg-[#0d131f] border border-black/10 dark:border-[#2A3347] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#1E293B] text-xs font-bold text-[#004b6e] dark:text-[#8cceff]">
              <Radio className="w-3.5 h-3.5 text-[#006c47] dark:text-emerald-400" />
              <span>
                {liveGps.status === 'connected'
                  ? 'Real GPS Connected'
                  : 'Live GPS Telemetry'}
              </span>
            </span>
            <span className="text-xs font-mono text-[#40484e] dark:text-[#94A3B8] tabular-nums">
              {straightKm} km route
            </span>
          </div>

          <div className="text-center space-y-1.5">
            <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
              {liveGps.status === 'connected'
                ? 'Live Device Coordinates Synced'
                : 'Awaiting Google Maps API Key or GPS Sync'}
            </p>
            <p className="text-xs font-mono text-[#006491] dark:text-[#8cceff] tabular-nums">
              {destCoords.lat.toFixed(5)}°, {destCoords.lng.toFixed(5)}°
              {liveGps.accuracy ? ` (±${Math.round(liveGps.accuracy)}m)` : ''}
            </p>
            <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
              {addressLabel} · {addressStreet}
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#40484e] dark:text-[#94A3B8] border-t border-black/5 dark:border-[#2A3347] pt-2">
            <span>
              Kitchen: {kitchenCoords.lat.toFixed(4)}°, {kitchenCoords.lng.toFixed(4)}°
            </span>
            <span>Stage {stage} of 4</span>
          </div>
        </div>
      )}

      {/* Real GPS Connection Control Bar */}
      <div className="p-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <LocateFixed
              className={`w-3.5 h-3.5 shrink-0 ${
                liveGps.status === 'connected'
                  ? 'text-[#006c47] dark:text-emerald-400'
                  : liveGps.status === 'denied' || liveGps.status === 'unavailable'
                    ? 'text-[#bb0027] dark:text-[#ff6b81]'
                    : 'text-[#006491] dark:text-[#8cceff]'
              }`}
            />
            <span className="text-xs font-bold text-[#141b2b] dark:text-[#F8FAFC]">
              {liveGps.status === 'connected'
                ? 'Real GPS Stream Connected'
                : liveGps.status === 'connecting'
                  ? 'Acquiring GPS Satellite Fix...'
                  : liveGps.status === 'denied'
                    ? 'GPS Permission Denied'
                    : liveGps.status === 'unavailable'
                      ? 'GPS Signal Unavailable'
                      : 'Connect Your Real GPS'}
            </span>
          </div>
          <p className="text-[11px] text-[#40484e] dark:text-[#94A3B8] font-mono tabular-nums mt-0.5 truncate">
            {liveGps.status === 'connected' && liveGps.lat !== null && liveGps.lng !== null
              ? `${liveGps.lat.toFixed(5)}°, ${liveGps.lng.toFixed(5)}° · ±${Math.round(liveGps.accuracy ?? 0)}m · ${liveGps.updatedAt ?? 'Now'}`
              : liveGps.errorMessage ||
                'Stream live browser coordinates onto the delivery map'}
          </p>
        </div>

        {liveGps.status === 'connected' ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onConnectGps}
              title="Refresh GPS reading"
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1E293B] border border-black/10 dark:border-[#2A3347] text-[11px] font-bold text-[#004b6e] dark:text-[#8cceff] flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Sync</span>
            </button>
            <button
              type="button"
              onClick={onDisconnectGps}
              className="px-2.5 py-1.5 rounded-lg bg-[#e1e8fd] dark:bg-[#1E293B] text-[11px] font-bold text-[#40484e] dark:text-[#CBD5E1]"
            >
              Pause GPS
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnectGps}
            disabled={liveGps.status === 'connecting'}
            className="px-3 py-1.5 rounded-lg bg-[#006491] hover:bg-[#004b6e] dark:bg-[#0078ae] dark:hover:bg-[#006491] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-60 transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>
              {liveGps.status === 'connecting' ? 'Connecting...' : 'Connect Real GPS'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
