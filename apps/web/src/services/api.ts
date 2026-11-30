import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export interface TrainSearchResult {
  id: string;
  number: string;
  name: string;
  origin?: string;
  destination?: string;
}

export interface Station {
  id: string;
  code: string;
  name: string;
  latitude: number;
  longitude: number;
  distanceFromOriginKm: number;
  scheduledArrival?: string;
  scheduledDeparture?: string;
  actualArrival?: string;
  actualDeparture?: string;
  delayMinutes?: number;
  status?: 'COMPLETED' | 'CURRENT' | 'UPCOMING' | 'SKIPPED';
  platform?: string;
}

export interface TrainStatusData {
  train: {
    id: string;
    number: string;
    name: string;
    origin: string;
    destination: string;
  };
  status: {
    state: 'ON TIME' | 'DELAYED' | 'EARLY' | 'AT STATION' | 'DEPARTED' | 'COMPLETED' | 'NOT STARTED' | 'DATA UNAVAILABLE';
    delayMinutes: number;
    lastUpdated: string;
    speedKmH?: number;
  };
  position: {
    latitude: number;
    longitude: number;
  };
  currentStation: Station;
  nextStation: Station;
  progress: {
    percentage: number;
    distanceTravelledKm: number;
    distanceRemainingKm: number;
  };
  etaDestination?: string;
  etaConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  route?: Station[];
  startDate?: string;
  originDepartureTime?: string;
  destinationArrivalTime?: string;
  nextStationDistanceRemainingKm?: number;
  prevStationKmTraveled?: number;
  segmentTotalKm?: number;
  segmentProgressPercentage?: number;
}

export interface TrainRouteData {
  id: string;
  number: string;
  name: string;
  origin: string;
  destination: string;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  route: Station[];
}

export interface WeatherInfo {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
  condition: string;
  icon: string;
  timestamp: string;
}

export interface ElevationProfile {
  points: Array<{
    distanceKm: number;
    elevationMeters: number;
    latitude: number;
    longitude: number;
  }>;
  highestElevationMeters: number;
  currentElevationMeters: number;
  averageElevationMeters: number;
}

export interface NearbyPOIItem {
  id: string;
  name: string;
  type: 'river' | 'lake' | 'mountain' | 'ghat' | 'bridge' | 'tunnel' | 'monument' | 'attraction' | 'city';
  distanceKm: number;
  latitude: number;
  longitude: number;
  description?: string;
}

// Search trains by query (number or name)
export const fetchTrainSearch = async (query: string): Promise<TrainSearchResult[]> => {
  const res = await apiClient.get('/trains/search', { params: { q: query } });
  return res.data?.data || [];
};

// Get live status for a train with optional date
export const fetchTrainStatus = async (trainId: string, date?: string): Promise<TrainStatusData> => {
  const params = date ? { date } : {};
  const res = await apiClient.get(`/trains/${trainId}/status`, { params });
  return res.data;
};

// Get full train details (schedule/route)
export const fetchTrainDetails = async (trainId: string): Promise<TrainRouteData> => {
  const res = await apiClient.get(`/trains/${trainId}`);
  return res.data?.data;
};

// Kept for backward compatibility
export const fetchTrainRoute = async (trainId: string): Promise<TrainRouteData> => {
  return fetchTrainDetails(trainId);
};

// Get weather at current position
export const fetchWeather = async (lat: number, lon: number): Promise<WeatherInfo> => {
  const res = await apiClient.get('/weather', { params: { lat, lon } });
  return res.data?.data;
};

// Get elevation profile
export const fetchElevation = async (routeId: string): Promise<ElevationProfile> => {
  const res = await apiClient.get(`/routes/${routeId}/elevation`);
  return res.data?.data;
};

// Get nearby POIs
export const fetchNearbyPOIs = async (lat: number, lon: number, trainId: string): Promise<NearbyPOIItem[]> => {
  const res = await apiClient.get('/geo/nearby', { params: { lat, lon, trainId } });
  return res.data?.data || [];
};

// Get GeoJSON route geometry for map
export const fetchRouteGeometry = async (trainId: string): Promise<[number, number][]> => {
  const res = await apiClient.get(`/trains/${trainId}/route-geometry`);
  return res.data?.data?.coordinates || [];
};

// Create share link
export const createShareLink = async (trainId: string): Promise<{ token: string; url: string }> => {
  const res = await apiClient.post('/shares', { trainId });
  return res.data;
};

export interface ClassAvailability {
  className: '1A' | '2A' | '3A' | 'SL' | '3E' | 'CC' | 'EC';
  status: string;
  statusCode: 'AVAILABLE' | 'RAC' | 'WL' | 'REGRET';
  seats: number;
  fare: number;
}

export interface TrainBetweenResult {
  number: string;
  name: string;
  type: string;
  origin: { code: string; name: string; departure: string; day: number };
  destination: { code: string; name: string; arrival: string; day: number };
  distanceKm: number;
  durationMinutes: number;
  haltsBetween: number;
  runDays: string[];
  runsOnDate: boolean;
  date: string;
  availabilities: ClassAvailability[];
}

// Fetch trains running between two stations for a date
export const fetchTrainsBetween = async (from: string, to: string, date?: string): Promise<TrainBetweenResult[]> => {
  const res = await apiClient.get('/trains/between', { params: { from, to, date } });
  return res.data?.data || [];
};

export interface StationItem {
  code: string;
  name: string;
  city: string;
  state: string;
}

// Fetch station autocomplete suggestions by code or name
export const fetchStationSuggestions = async (query: string): Promise<StationItem[]> => {
  const res = await apiClient.get('/geo/stations', { params: { q: query } });
  return res.data?.data || [];
};
