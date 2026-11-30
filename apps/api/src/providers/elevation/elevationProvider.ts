import axios from 'axios';
import { RouteElevation, ElevationPoint, Station } from '../../types/index.js';

export class ElevationProvider {
  private apiKey: string;

  constructor(apiKey: string = process.env.OPENTOPOGRAPHY_API_KEY || 'd1172362c33af50dfb536a6a4820b4ec') {
    this.apiKey = apiKey;
  }

  async getRouteElevation(stations: Station[], routeCoords?: [number, number][]): Promise<RouteElevation> {
    if (stations.length < 2) {
      return { points: [], highestElevationMeters: 0, currentElevationMeters: 0, averageElevationMeters: 0 };
    }

    const points: ElevationPoint[] = [];

    // Use route coords if available (for more accurate profile), otherwise use station coords
    const sampleCoords: Array<{ lat: number; lng: number; dist: number }> = [];
    
    if (routeCoords && routeCoords.length > 0) {
      // Sample up to 20 points evenly along the route
      const step = Math.max(1, Math.floor(routeCoords.length / 20));
      const totalDist = stations[stations.length - 1]?.distanceFromOriginKm || 1000;
      routeCoords.forEach((coord, i) => {
        if (i % step === 0) {
          const progress = i / routeCoords!.length;
          sampleCoords.push({ lng: coord[0], lat: coord[1], dist: progress * totalDist });
        }
      });
    } else {
      stations.forEach(s => {
        if (s.latitude && s.longitude) {
          sampleCoords.push({ lat: s.latitude, lng: s.longitude, dist: s.distanceFromOriginKm });
        }
      });
    }

    if (this.apiKey && sampleCoords.length > 0) {
      try {
        // OpenTopography point service API
        const lats = sampleCoords.map(s => s.lat).join(',');
        const lons = sampleCoords.map(s => s.lng).join(',');
        
        const res = await axios.get('https://api.opentopography.org/api/pointdemservice', {
          params: {
            demtype: 'SRTMGL1',
            lat: lats,
            lon: lons,
            outputFormat: 'JSON',
            API_Key: this.apiKey
          },
          timeout: 8000
        });

        if (res.data && res.data.results && Array.isArray(res.data.results)) {
          res.data.results.forEach((item: { elevation?: number }, idx: number) => {
            const coord = sampleCoords[idx];
            if (coord) {
              points.push({
                distanceKm: coord.dist,
                elevationMeters: Math.max(0, item.elevation || 0),
                latitude: coord.lat,
                longitude: coord.lng
              });
            }
          });
        }
      } catch (e) {
        console.warn('OpenTopography API error, using geographic estimation');
      }
    }

    // Fallback: generate smooth topographical profile based on lat/lng
    if (points.length === 0) {
      sampleCoords.forEach((coord) => {
        // Estimate elevation based on known Indian geography
        let elev = 15;
        const d = coord.dist;
        const lat = coord.lat;
        const lng = coord.lng;

        // Western Ghats (lat 8-22, lng 72-78)
        if (lng >= 72 && lng <= 78 && lat >= 18 && lat <= 22) {
          elev = 400 + Math.sin(d / 50) * 200;
        }
        // Rajasthan / Gujarat plains
        else if (lat >= 21 && lat <= 28 && lng >= 70 && lng <= 78) {
          elev = 100 + Math.sin(d / 100) * 50;
        }
        // Indo-Gangetic plains (UP/Bihar)
        else if (lat >= 24 && lat <= 28 && lng >= 75 && lng <= 85) {
          elev = 120 + Math.cos(d / 120) * 40;
        }
        // Deccan Plateau (lat 14-21, lng 74-80)
        else if (lat >= 14 && lat <= 21 && lng >= 74 && lng <= 80) {
          elev = 500 + Math.sin(d / 70) * 150;
        }
        // Delhi NCR
        else if (lat >= 28 && lat <= 29 && lng >= 76 && lng <= 78) {
          elev = 216 + Math.random() * 30;
        }
        // Mumbai coastal
        else if (lat >= 18 && lat <= 20 && lng >= 72 && lng <= 73) {
          elev = 10 + Math.random() * 20;
        }
        else {
          elev = 150 + Math.sin(d / 80) * 100;
        }

        points.push({
          distanceKm: d,
          elevationMeters: Math.max(0, Math.round(elev)),
          latitude: coord.lat,
          longitude: coord.lng
        });
      });
    }

    const elevations = points.map(p => p.elevationMeters);
    const highest = Math.max(...elevations, 0);
    const avg = Math.round(elevations.reduce((a, b) => a + b, 0) / (elevations.length || 1));
    const current = points[Math.floor(points.length / 2)]?.elevationMeters || avg;

    return {
      points,
      highestElevationMeters: highest,
      currentElevationMeters: current,
      averageElevationMeters: avg
    };
  }
}
