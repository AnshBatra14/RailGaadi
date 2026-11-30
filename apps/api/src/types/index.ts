export type TrainState =
  | 'ON TIME'
  | 'DELAYED'
  | 'EARLY'
  | 'AT STATION'
  | 'DEPARTED'
  | 'COMPLETED'
  | 'NOT STARTED'
  | 'DATA UNAVAILABLE';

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

export interface Train {
  id: string;
  number: string;
  name: string;
  origin: string;
  destination: string;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  route: Station[];
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface TrainProgress {
  percentage: number;
  distanceTravelledKm: number;
  distanceRemainingKm: number;
}

export interface TrainStatusResponse {
  train: {
    id: string;
    number: string;
    name: string;
    origin: string;
    destination: string;
  };
  status: {
    state: TrainState;
    delayMinutes: number;
    lastUpdated: string;
    speedKmH?: number;
  };
  position: GeoPoint;
  currentStation: Station;
  nextStation: Station;
  progress: TrainProgress;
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

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
  condition: string;
  icon: string;
  timestamp: string;
}

export interface ElevationPoint {
  distanceKm: number;
  elevationMeters: number;
  latitude: number;
  longitude: number;
}

export interface RouteElevation {
  points: ElevationPoint[];
  highestElevationMeters: number;
  currentElevationMeters: number;
  averageElevationMeters: number;
}

export interface NearbyPOI {
  id: string;
  name: string;
  type: 'river' | 'lake' | 'mountain' | 'ghat' | 'bridge' | 'tunnel' | 'monument' | 'attraction' | 'city';
  distanceKm: number;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface ShareTokenData {
  token: string;
  trainId: string;
  createdAt: string;
}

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
