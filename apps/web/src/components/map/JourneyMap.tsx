import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Navigation, Maximize2, Zap } from 'lucide-react';
import type { Station, TrainStatusData, TrainRouteData } from '../../services/api';
import { fetchRouteGeometry } from '../../services/api';

interface JourneyMapProps {
  status: TrainStatusData | null;
  routeData: TrainRouteData | null;
  theme: 'light' | 'dark';
  trainId?: string;
}

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_API_KEY || 'RFhyBBotCKiPakdl5Pky';

function isValidCoord(lat?: number, lng?: number): boolean {
  return typeof lat === 'number' && typeof lng === 'number' && !Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== 0 || lng !== 0);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function calculateBearing(startLat: number, startLng: number, destLat: number, destLng: number): number {
  const startLatRad = (startLat * Math.PI) / 180;
  const startLngRad = (startLng * Math.PI) / 180;
  const destLatRad = (destLat * Math.PI) / 180;
  const destLngRad = (destLng * Math.PI) / 180;

  const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
  const x =
    Math.cos(startLatRad) * Math.sin(destLatRad) -
    Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);

  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/** Merge station coordinates from routeData into status.route so GPS points are always present. */
function getMergedStations(status: TrainStatusData | null, routeData: TrainRouteData | null): Station[] {
  const fallbackByCode = new Map<string, Station>();
  for (const st of routeData?.route || []) {
    if (st.code && isValidCoord(st.latitude, st.longitude)) {
      fallbackByCode.set(st.code, st);
    }
  }

  const baseStations = status?.route && status.route.length > 0
    ? status.route
    : routeData?.route || [];

  return baseStations
    .map(st => {
      if (isValidCoord(st.latitude, st.longitude)) return st;
      const fallback = fallbackByCode.get(st.code);
      return fallback
        ? { ...st, latitude: fallback.latitude, longitude: fallback.longitude }
        : st;
    })
    .filter(st => isValidCoord(st.latitude, st.longitude));
}

/** Split a coordinate polyline by normalized progress (0..1) using geographic segment lengths. */
function splitRouteByProgress(
  coords: [number, number][],
  progressFraction: number
): {
  completedCoords: [number, number][];
  remainingCoords: [number, number][];
  snappedPoint: [number, number];
  bearing: number;
} {
  if (coords.length === 0) {
    return { completedCoords: [], remainingCoords: [], snappedPoint: [78.9629, 20.5937], bearing: 0 };
  }
  if (coords.length === 1) {
    return { completedCoords: [], remainingCoords: coords, snappedPoint: coords[0], bearing: 0 };
  }

  const clamped = Math.min(1, Math.max(0, progressFraction));
  const segLengths: number[] = [];
  let totalLen = 0;

  for (let i = 0; i < coords.length - 1; i++) {
    const [lng1, lat1] = coords[i];
    const [lng2, lat2] = coords[i + 1];
    const avgLatRad = (((lat1 + lat2) / 2) * Math.PI) / 180;
    const dx = (lng2 - lng1) * Math.cos(avgLatRad);
    const dy = lat2 - lat1;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    totalLen += len;
  }

  if (totalLen === 0 || clamped <= 0) {
    return {
      completedCoords: [],
      remainingCoords: coords,
      snappedPoint: coords[0],
      bearing: calculateBearing(coords[0][1], coords[0][0], coords[1][1], coords[1][0])
    };
  }

  if (clamped >= 1) {
    const last = coords[coords.length - 1];
    const prev = coords[coords.length - 2];
    return {
      completedCoords: coords,
      remainingCoords: [],
      snappedPoint: last,
      bearing: calculateBearing(prev[1], prev[0], last[1], last[0])
    };
  }

  const targetLen = clamped * totalLen;
  let accumulated = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (accumulated + segLen >= targetLen && segLen > 0) {
      const t = (targetLen - accumulated) / segLen;
      const [lng1, lat1] = coords[i];
      const [lng2, lat2] = coords[i + 1];
      const splitPoint: [number, number] = [
        lng1 + (lng2 - lng1) * t,
        lat1 + (lat2 - lat1) * t
      ];
      return {
        completedCoords: [...coords.slice(0, i + 1), splitPoint],
        remainingCoords: [splitPoint, ...coords.slice(i + 1)],
        snappedPoint: splitPoint,
        bearing: calculateBearing(lat1, lng1, lat2, lng2)
      };
    }
    accumulated += segLen;
  }

  const last = coords[coords.length - 1];
  const prev = coords[coords.length - 2];
  return {
    completedCoords: coords,
    remainingCoords: [],
    snappedPoint: last,
    bearing: calculateBearing(prev[1], prev[0], last[1], last[0])
  };
}

export const JourneyMap: React.FC<JourneyMapProps> = ({ status, routeData, theme, trainId }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const markerElRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const fittedKeyRef = useRef<string | null>(null);

  const [mapMode, setMapMode] = useState<'follow' | 'overview' | 'explore'>('overview');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [geoCoords, setGeoCoords] = useState<[number, number][]>([]);

  const mergedStations = useMemo(() => getMergedStations(status, routeData), [status, routeData]);

  // Fetch GeoJSON route geometry (falls back to station coordinates)
  useEffect(() => {
    if (!trainId) return;
    let active = true;
    setGeoCoords([]);
    fittedKeyRef.current = null;

    fetchRouteGeometry(trainId)
      .then(coords => {
        if (!active) return;
        if (coords && coords.length >= 2) {
          setGeoCoords(coords);
        }
      })
      .catch(() => {
        // Station fallback handled via activeCoords below
      });

    return () => {
      active = false;
    };
  }, [trainId]);

  const activeCoords = useMemo<[number, number][]>(() => {
    if (geoCoords.length >= 2) return geoCoords;
    return mergedStations.map(s => [s.longitude, s.latitude] as [number, number]);
  }, [geoCoords, mergedStations]);

  const routeSplit = useMemo(() => {
    const currDist = status?.progress?.distanceTravelledKm || 0;
    const totalDist =
      routeData?.totalDistanceKm ||
      (currDist + (status?.progress?.distanceRemainingKm || 0)) ||
      1000;
    const fraction = totalDist > 0 ? currDist / totalDist : 0;
    return splitRouteByProgress(activeCoords, fraction);
  }, [activeCoords, status?.progress?.distanceTravelledKm, status?.progress?.distanceRemainingKm, routeData?.totalDistanceKm]);

  // Initialize MapLibre GL map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    setIsMapLoaded(false);
    fittedKeyRef.current = null;

    const styleUrl = theme === 'dark'
      ? `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${MAPTILER_KEY}`
      : `https://api.maptiler.com/maps/dataviz/style.json?key=${MAPTILER_KEY}`;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: styleUrl,
      center: [78.9629, 20.5937],
      zoom: 4.5,
      pitch: 25,
      bearing: 0,
      attributionControl: false,
      fadeDuration: 0
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: true }), 'bottom-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('load', () => {
      setIsMapLoaded(true);
    });

    map.on('dragstart', () => {
      setMapMode('explore');
    });

    mapRef.current = map;

    return () => {
      setIsMapLoaded(false);
      popupRef.current?.remove();
      popupRef.current = null;
      markerRef.current?.remove();
      markerRef.current = null;
      markerElRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [theme]);

  // Draw route way layers (outer glow, casing, upcoming route way, completed route way)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded || activeCoords.length < 2) return;

    const updateLineSource = (id: string, coords: [number, number][], addLayersFn: () => void) => {
      const data = {
        type: 'FeatureCollection' as const,
        features: coords.length >= 2
          ? [{
              type: 'Feature' as const,
              properties: {},
              geometry: { type: 'LineString' as const, coordinates: coords }
            }]
          : []
      };

      if (map.getSource(id)) {
        (map.getSource(id) as maplibregl.GeoJSONSource).setData(data);
      } else {
        map.addSource(id, { type: 'geojson', data });
        addLayersFn();
      }
    };

    const beforeStationLayer = map.getLayer('station-dots') ? 'station-dots' : undefined;

    // Full Route Glow + Casing + Upcoming Route Way
    updateLineSource('full-route', activeCoords, () => {
      map.addLayer({
        id: 'route-glow',
        type: 'line',
        source: 'full-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#3b82f6',
          'line-width': 11,
          'line-opacity': 0.22,
          'line-blur': 4
        }
      }, beforeStationLayer);

      map.addLayer({
        id: 'route-casing',
        type: 'line',
        source: 'full-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': theme === 'dark' ? '#0f172a' : '#ffffff',
          'line-width': 6.5,
          'line-opacity': 0.85
        }
      }, beforeStationLayer);
    });

    const remainingCoords = routeSplit.remainingCoords.length >= 2 ? routeSplit.remainingCoords : [];
    updateLineSource('remaining-route', remainingCoords, () => {
      map.addLayer({
        id: 'route-remaining',
        type: 'line',
        source: 'remaining-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': theme === 'dark' ? '#60a5fa' : '#2563eb',
          'line-width': 4,
          'line-opacity': 0.95
        }
      }, beforeStationLayer);

      map.addLayer({
        id: 'route-remaining-ties',
        type: 'line',
        source: 'remaining-route',
        layout: { 'line-join': 'miter', 'line-cap': 'butt' },
        paint: {
          'line-color': theme === 'dark' ? '#dbeafe' : '#eff6ff',
          'line-width': 1.5,
          'line-opacity': 0.55,
          'line-dasharray': [2, 3]
        }
      }, beforeStationLayer);
    });

    const completedCoords = routeSplit.completedCoords.length >= 2 ? routeSplit.completedCoords : [];
    updateLineSource('completed-route', completedCoords, () => {
      map.addLayer({
        id: 'route-completed',
        type: 'line',
        source: 'completed-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#22c55e',
          'line-width': 4.5,
          'line-opacity': 0.98
        }
      }, beforeStationLayer);
    });

    // Auto-fit full route way once when entering overview mode
    const fitKey = `${trainId || ''}-${theme}-${activeCoords.length}`;
    if (mapMode === 'overview' && fittedKeyRef.current !== fitKey) {
      fittedKeyRef.current = fitKey;
      const bounds = activeCoords.reduce(
        (acc, c) => acc.extend(c),
        new maplibregl.LngLatBounds(activeCoords[0], activeCoords[0])
      );
      map.fitBounds(bounds, { padding: 65, duration: 900, pitch: 20 });
    }
  }, [activeCoords, routeSplit.completedCoords, routeSplit.remainingCoords, isMapLoaded, theme, mapMode, trainId]);

  // Render halt station dots, origin/destination highlights, labels, and click popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded || mergedStations.length === 0) return;

    const fcData = {
      type: 'FeatureCollection' as const,
      features: mergedStations.map((st, idx) => ({
        type: 'Feature' as const,
        properties: {
          id: st.id,
          name: st.name,
          code: st.code,
          distance: st.distanceFromOriginKm,
          status: st.status || 'UPCOMING',
          scheduledArrival: st.scheduledArrival || '',
          scheduledDeparture: st.scheduledDeparture || '',
          actualArrival: st.actualArrival || '',
          actualDeparture: st.actualDeparture || '',
          isEndpoint: idx === 0 ? 'origin' : idx === mergedStations.length - 1 ? 'destination' : 'halt'
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [st.longitude, st.latitude]
        }
      }))
    };

    if (map.getSource('stations')) {
      (map.getSource('stations') as maplibregl.GeoJSONSource).setData(fcData);
    } else {
      map.addSource('stations', { type: 'geojson', data: fcData });

      map.addLayer({
        id: 'station-dots',
        type: 'circle',
        source: 'stations',
        paint: {
          'circle-radius': [
            'case',
            ['==', ['get', 'status'], 'CURRENT'], 8.5,
            ['!=', ['get', 'isEndpoint'], 'halt'], 7.5,
            5
          ],
          'circle-color': [
            'case',
            ['==', ['get', 'isEndpoint'], 'origin'], '#22c55e',
            ['==', ['get', 'isEndpoint'], 'destination'], '#ef4444',
            ['==', ['get', 'status'], 'CURRENT'], '#f59e0b',
            ['==', ['get', 'status'], 'COMPLETED'], '#22c55e',
            '#ffffff'
          ],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': theme === 'dark' ? '#0f172a' : '#1d4ed8'
        }
      });

      map.addLayer({
        id: 'station-labels',
        type: 'symbol',
        source: 'stations',
        minzoom: 5,
        layout: {
          'text-field': ['get', 'code'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 10,
          'text-offset': [0, 1.35],
          'text-anchor': 'top',
          'text-allow-overlap': false
        },
        paint: {
          'text-color': theme === 'dark' ? '#f8fafc' : '#0f172a',
          'text-halo-color': theme === 'dark' ? '#0f172a' : '#ffffff',
          'text-halo-width': 2
        }
      });

      map.on('mouseenter', 'station-dots', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'station-dots', () => {
        map.getCanvas().style.cursor = '';
      });

      map.on('click', 'station-dots', (e) => {
        const feature = e.features?.[0];
        if (!feature || feature.geometry.type !== 'Point') return;
        const props = feature.properties || {};
        const coords = feature.geometry.coordinates as [number, number];
        const arr = props.actualArrival || props.scheduledArrival || '';
        const dep = props.actualDeparture || props.scheduledDeparture || '';
        const timing = [arr ? `Arr ${arr}` : '', dep ? `Dep ${dep}` : ''].filter(Boolean).join(' · ');

        popupRef.current?.remove();
        popupRef.current = new maplibregl.Popup({ offset: 12, closeButton: true })
          .setLngLat(coords)
          .setHTML(`
            <div style="font-family: system-ui, sans-serif; color: #0f172a; min-width: 150px;">
              <div style="font-weight: 800; font-size: 13px;">${escapeHtml(String(props.name || ''))} (${escapeHtml(String(props.code || ''))})</div>
              <div style="font-size: 11px; color: #475569; margin-top: 3px;">
                ${Number(props.distance || 0)} km · ${escapeHtml(String(props.status || 'UPCOMING'))}
              </div>
              ${timing ? `<div style="font-size: 11px; color: #2563eb; font-weight: 600; margin-top: 3px;">${escapeHtml(timing)}</div>` : ''}
            </div>
          `)
          .addTo(map);
      });
    }
  }, [mergedStations, isMapLoaded, theme]);

  // Smooth Train Marker movement and directional bearing
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapLoaded || !status?.position) return;

    let { latitude, longitude } = status.position;
    if (!isValidCoord(latitude, longitude) && status.currentStation) {
      latitude = status.currentStation.latitude;
      longitude = status.currentStation.longitude;
    }

    let snappedLng = longitude;
    let snappedLat = latitude;
    let bearing = 0;

    if (activeCoords.length >= 2) {
      snappedLng = routeSplit.snappedPoint[0];
      snappedLat = routeSplit.snappedPoint[1];
      bearing = routeSplit.bearing;
    } else if (
      status.nextStation &&
      isValidCoord(status.nextStation.latitude, status.nextStation.longitude) &&
      (status.nextStation.latitude !== snappedLat || status.nextStation.longitude !== snappedLng)
    ) {
      bearing = calculateBearing(snappedLat, snappedLng, status.nextStation.latitude, status.nextStation.longitude);
    }

    if (!isValidCoord(snappedLat, snappedLng)) return;

    if (!markerRef.current) {
      const el = document.createElement('div');
      el.className = 'train-map-marker';
      el.style.cssText = `
        width: 44px; height: 44px;
        background: linear-gradient(135deg, #1d4ed8, #3b82f6);
        color: #ffffff;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 0 0 6px rgba(59,130,246,0.35), 0 0 20px rgba(59,130,246,0.6);
        cursor: pointer;
        border: 2px solid #ffffff;
        transition: transform 0.5s ease-out;
      `;
      el.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${bearing}deg)">
          <rect x="4" y="3" width="16" height="16" rx="2"></rect>
          <path d="M4 11h16"></path>
          <path d="M12 3v8"></path>
          <path d="m8 19-2 3"></path>
          <path d="m18 22-2-3"></path>
          <circle cx="8" cy="15" r="1"></circle>
          <circle cx="16" cy="15" r="1"></circle>
        </svg>
      `;

      markerElRef.current = el;
      markerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([snappedLng, snappedLat])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([snappedLng, snappedLat]);
      if (markerElRef.current) {
        const svg = markerElRef.current.querySelector('svg');
        if (svg) svg.style.transform = `rotate(${bearing}deg)`;
      }
    }

    if (mapMode === 'follow') {
      map.easeTo({
        center: [snappedLng, snappedLat],
        zoom: 10,
        pitch: 40,
        duration: 800
      });
    }
  }, [isMapLoaded, status?.position, status?.currentStation, status?.nextStation, activeCoords.length, routeSplit.snappedPoint, routeSplit.bearing, mapMode]);

  const handleRecenter = () => {
    setMapMode('follow');
    if (mapRef.current) {
      const target = activeCoords.length >= 2
        ? routeSplit.snappedPoint
        : status?.position && isValidCoord(status.position.latitude, status.position.longitude)
          ? ([status.position.longitude, status.position.latitude] as [number, number])
          : null;
      if (target) {
        mapRef.current.easeTo({
          center: target,
          zoom: 10.5,
          pitch: 40,
          duration: 800
        });
      }
    }
  };

  const handleOverview = () => {
    setMapMode('overview');
    if (mapRef.current && activeCoords.length >= 2) {
      const bounds = activeCoords.reduce(
        (acc, c) => acc.extend(c),
        new maplibregl.LngLatBounds(activeCoords[0], activeCoords[0])
      );
      mapRef.current.fitBounds(bounds, { padding: 65, duration: 1000, pitch: 20 });
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Map Mode Controls */}
      <div style={{
        position: 'absolute', top: '16px', left: '16px', zIndex: 10,
        display: 'flex', gap: '8px',
        background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)',
        padding: '6px', borderRadius: '999px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
      }}>
        <button
          onClick={handleRecenter}
          style={{
            padding: '7px 16px', borderRadius: '999px',
            fontSize: '12px', fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: '6px',
            background: mapMode === 'follow' ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'transparent',
            color: mapMode === 'follow' ? '#ffffff' : 'rgba(255,255,255,0.6)',
            transition: 'all 0.2s ease', border: 'none', cursor: 'pointer'
          }}
        >
          <Navigation size={13} />
          <span>Follow Train</span>
        </button>
        <button
          onClick={handleOverview}
          style={{
            padding: '7px 16px', borderRadius: '999px',
            fontSize: '12px', fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: '6px',
            background: mapMode === 'overview' ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : 'transparent',
            color: mapMode === 'overview' ? '#ffffff' : 'rgba(255,255,255,0.6)',
            transition: 'all 0.2s ease', border: 'none', cursor: 'pointer'
          }}
        >
          <Maximize2 size={13} />
          <span>Full Route</span>
        </button>
      </div>

      {/* Route Way Legend */}
      <div style={{
        position: 'absolute', top: '16px', right: '16px', zIndex: 10,
        display: 'flex', alignItems: 'center', gap: '12px',
        background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)',
        padding: '7px 14px', borderRadius: '999px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.85)'
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '12px', height: '3px', borderRadius: '2px', background: '#22c55e' }} />
          Completed
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '12px', height: '3px', borderRadius: '2px', background: '#60a5fa' }} />
          Route Way
        </span>
      </div>

      {/* Telemetry Speed & Position Widget */}
      {status && (
        <div style={{
          position: 'absolute', bottom: '24px', left: '16px', zIndex: 10,
          background: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '10px 18px', borderRadius: '14px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={15} color="#34d399" />
            <span style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>
              {status.status.speedKmH || '85'} km/h
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
            Next: {status.nextStation?.name} ({status.nextStationDistanceRemainingKm || 0} km)
          </div>
        </div>
      )}
    </div>
  );
};
