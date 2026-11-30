import axios, { AxiosInstance } from 'axios';

export interface RRStation {
  code: string;
  name: string;
  lat: number;
  lng: number;
}

export interface RRTrainDetails {
  number: string;
  name: string;
  type: string;
  category: string;
  source: RRStation;
  destination: RRStation;
  runDays: string[];
  distance: number;
  duration: number;
  avgSpeed: number;
  maxSpeed: number;
  totalHalts: number;
}

export interface RRRouteStop {
  sequence: number;
  station?: RRStation;
  stationCode?: string;
  stationName?: string;
  isHalt: boolean;
  status?: string;
  scheduledArrival?: string;
  scheduledDeparture?: string;
  actualArrival?: string;
  actualDeparture?: string;
  departure?: string;
  arrival?: string;
  platform?: string;
  distance: number;
  speedToNextStationKmph?: number;
}

export interface RRLiveStatus {
  trainNumber: string;
  trainName: string;
  startDate: string;
  lastUpdatedAt: string;
  status: string;
  train: RRTrainDetails;
  isLive: boolean;
  trackingMode: string;
  currentLocation: {
    stationCode: string;
    sequence: number;
    status: string;
    isHalt: boolean;
    isActualPosition: boolean;
    segmentProgress?: number;
    lat?: number;
    lng?: number;
  };
  previousHalt: {
    stationCode: string;
    stationName: string;
    sequence: number;
    distance: number;
    lat?: number;
    lng?: number;
  };
  nextHalt: {
    stationCode: string;
    stationName: string;
    sequence: number;
    distance: number;
    lat?: number;
    lng?: number;
  };
  delayMinutes: number;
  route: RRRouteStop[];
}

export interface RRGeoJSON {
  trainNumber: string;
  format: string;
  geojson: {
    type: string;
    properties: Record<string, unknown>;
    geometry: {
      type: string;
      coordinates: [number, number][];
    };
  };
}

export class RailRadarClient {
  private client: AxiosInstance;
  private lookupCache: Record<string, string> | null = null;
  private lookupCacheTime = 0;
  private readonly LOOKUP_TTL = 30 * 60 * 1000; // 30 minutes

  constructor(apiKey: string) {
    this.client = axios.create({
      baseURL: 'https://api.railradar.in/v1',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  /** Fetch all train lookup map (trainNumber -> trainName). Cached for 30 minutes. */
  async getTrainLookup(): Promise<Record<string, string>> {
    const now = Date.now();
    if (this.lookupCache && (now - this.lookupCacheTime) < this.LOOKUP_TTL) {
      return this.lookupCache;
    }
    const res = await this.client.get('/lookup/trains');
    this.lookupCache = res.data.data as Record<string, string>;
    this.lookupCacheTime = now;
    return this.lookupCache;
  }

  /** Search trains by number or partial name */
  async searchTrains(query: string): Promise<Array<{ number: string; name: string }>> {
    const lookup = await this.getTrainLookup();
    const q = query.trim().toLowerCase();
    const results: Array<{ number: string; name: string }> = [];

    for (const [number, name] of Object.entries(lookup)) {
      if (number.includes(q) || name.toLowerCase().includes(q)) {
        results.push({ number, name });
        if (results.length >= 20) break; // Limit results
      }
    }

    // Sort: exact number match first, then name matches
    results.sort((a, b) => {
      const aExact = a.number === query ? -1 : 0;
      const bExact = b.number === query ? -1 : 0;
      return aExact - bExact || a.number.localeCompare(b.number);
    });

    return results;
  }

  /** Get full train details + schedule */
  async getTrainDetails(trainNumber: string): Promise<{ train: RRTrainDetails; route: RRRouteStop[] }> {
    const res = await this.client.get(`/trains/${trainNumber}`);
    return res.data.data;
  }

  /** Get live running status for date (defaults to today) */
  async getLiveStatus(trainNumber: string, date?: string): Promise<RRLiveStatus> {
    const params = date ? { date } : {};
    const res = await this.client.get(`/trains/${trainNumber}/live`, { params });
    return res.data.data;
  }

  /** Get precise GeoJSON route geometry */
  async getRouteGeometry(trainNumber: string): Promise<RRGeoJSON> {
    const res = await this.client.get(`/trains/${trainNumber}/route`);
    return res.data.data;
  }

  /** Get trains running between two station codes */
  async getTrainsBetween(from: string, to: string): Promise<any> {
    const res = await this.client.get(`/trains/between/${from.toUpperCase()}/${to.toUpperCase()}`);
    return res.data.data;
  }

  /** Get complete station dictionary (10,586 stations) */
  async getStationLookup(): Promise<Record<string, string>> {
    const res = await this.client.get('/lookup/stations');
    return res.data?.data || {};
  }
}
