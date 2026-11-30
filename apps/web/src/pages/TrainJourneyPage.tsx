import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from '../components/common/Navbar';
import { JourneyMap } from '../components/map/JourneyMap';
import { JourneyProgressCard } from '../components/analytics/JourneyProgressCard';
import { AnalyticsDashboard } from '../components/analytics/AnalyticsDashboard';
import { TravelTimeline } from '../components/timeline/TravelTimeline';
import { ElevationChart } from '../components/elevation/ElevationChart';
import { WeatherCard } from '../components/weather/WeatherCard';
import { NearbySection } from '../components/nearby/NearbySection';
import { ShareModal } from '../components/common/ShareModal';
import { fetchTrainStatus, fetchTrainDetails, fetchWeather, fetchElevation, fetchNearbyPOIs } from '../services/api';
import { Star, AlertCircle, Loader, Calendar, Send } from 'lucide-react';

interface TrainJourneyPageProps {
  trainId: string;
  onOpenSearch: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  favouriteCount: number;
}

export const TrainJourneyPage: React.FC<TrainJourneyPageProps> = ({
  trainId,
  onOpenSearch,
  theme,
  toggleTheme,
  isFavourite,
  onToggleFavourite,
  favouriteCount
}) => {
  const [shareOpen, setShareOpen] = useState(false);

  // Helper date strings (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgoStr = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Live Train Status for selected date (Auto Refresh every 30s)
  const {
    data: status,
    error: statusError,
    isLoading: statusLoading,
    refetch: refetchStatus,
    isRefetching: statusRefetching,
    dataUpdatedAt
  } = useQuery({
    queryKey: ['trainStatus', trainId, selectedDate],
    queryFn: () => fetchTrainStatus(trainId, selectedDate),
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    retry: 2
  });

  // Full Train Details (schedule/route with coordinates) - for map
  const { data: trainDetails } = useQuery({
    queryKey: ['trainDetails', trainId],
    queryFn: () => fetchTrainDetails(trainId),
    staleTime: 5 * 60 * 1000
  });

  // Weather Data - only when we have position
  const { data: weather } = useQuery({
    queryKey: ['weather', status?.position?.latitude, status?.position?.longitude],
    queryFn: () => fetchWeather(
      status?.position?.latitude || 22.5,
      status?.position?.longitude || 78.5
    ),
    enabled: !!(status?.position?.latitude && status?.position?.latitude !== 0),
    refetchInterval: 10 * 60 * 1000
  });

  // Elevation Profile
  const { data: elevation } = useQuery({
    queryKey: ['elevation', trainId],
    queryFn: () => fetchElevation(trainId),
    staleTime: 30 * 60 * 1000
  });

  // Geographic POIs
  const { data: pois } = useQuery({
    queryKey: ['nearbyPois', status?.position?.latitude, status?.position?.longitude, trainId],
    queryFn: () => fetchNearbyPOIs(
      status?.position?.latitude || 22.5,
      status?.position?.longitude || 78.5,
      trainId
    ),
    enabled: !!(status?.position?.latitude && status?.position?.latitude !== 0)
  });

  const updatedSecAgo = dataUpdatedAt
    ? Math.max(1, Math.round((Date.now() - dataUpdatedAt) / 1000))
    : null;

  const routeForTimeline = status?.route && status.route.length > 0
    ? status.route
    : trainDetails?.route || [];

  // Loading State
  if (statusLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
        <Navbar
          onOpenSearch={onOpenSearch}
          onShare={() => setShareOpen(true)}
          onRefresh={() => refetchStatus()}
          isRefreshing={statusRefetching}
          theme={theme}
          toggleTheme={toggleTheme}
          activeTrainNumber={trainId}
          activeTrainName="Loading..."
          favouriteCount={favouriteCount}
        />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px' }}>
          <Loader size={60} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>
              Fetching Status for Train #{trainId} ({selectedDate})
            </p>
            <p style={{ fontSize: '14px', color: 'var(--text-tertiary)' }}>
              Connecting to RailRadar real-time data engine...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (statusError && !status) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
        <Navbar
          onOpenSearch={onOpenSearch}
          onShare={() => setShareOpen(true)}
          onRefresh={() => refetchStatus()}
          isRefreshing={statusRefetching}
          theme={theme}
          toggleTheme={toggleTheme}
          activeTrainNumber={trainId}
          activeTrainName="Error"
          favouriteCount={favouriteCount}
        />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
          <AlertCircle size={48} color="var(--error)" />
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>
              No Data Available for Train #{trainId} on {selectedDate}
            </p>
            <p style={{ fontSize: '14px', color: 'var(--text-tertiary)', maxWidth: '380px' }}>
              This train may not run on this date, or live status is not available.
              Try selecting a different journey date below.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => setSelectedDate(todayStr)}
              style={{ padding: '8px 18px', background: 'var(--accent)', color: '#fff', borderRadius: '999px', fontWeight: 600, fontSize: '13px' }}
            >
              Track Today's Journey
            </button>
            <button
              onClick={onOpenSearch}
              style={{ padding: '8px 18px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '999px', fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}
            >
              Search Another Train
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>

      {/* Top Nav Bar */}
      <Navbar
        onOpenSearch={onOpenSearch}
        onShare={() => setShareOpen(true)}
        onRefresh={() => refetchStatus()}
        isRefreshing={statusRefetching}
        theme={theme}
        toggleTheme={toggleTheme}
        activeTrainNumber={status?.train.number}
        activeTrainName={status?.train.name}
        favouriteCount={favouriteCount}
      />

      <main style={{ flex: 1, padding: '20px 24px', maxWidth: '1480px', margin: '0 auto', width: '100%' }}>

        {/* Journey Sub-Header Bar with Date Selector */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '20px', flexWrap: 'wrap', gap: '14px',
          background: 'var(--surface)', padding: '14px 20px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={onToggleFavourite}
              title={isFavourite ? 'Remove from Favourites' : 'Add to Favourites'}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 14px', borderRadius: '999px',
                background: isFavourite ? 'rgba(251,191,36,0.1)' : 'var(--background)',
                border: `1px solid ${isFavourite ? 'rgba(251,191,36,0.4)' : 'var(--border)'}`,
                color: isFavourite ? '#f59e0b' : 'var(--text-secondary)',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Star size={15} fill={isFavourite ? '#f59e0b' : 'none'} />
              <span>{isFavourite ? 'Favourited' : 'Favourite'}</span>
            </button>

            {/* Departure Time & Date Info Badge */}
            {status?.originDepartureTime && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '4px 12px', borderRadius: 'var(--radius-sm)',
                background: 'var(--info-bg)', color: 'var(--info)',
                fontSize: '13px', fontWeight: 600
              }}>
                <Send size={14} />
                <span>Origin Departure: {status.originDepartureTime}</span>
              </div>
            )}

            {updatedSecAgo && (
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                Updated {updatedSecAgo}s ago
              </span>
            )}
          </div>

          {/* Journey Date Picker / Selector Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginRight: '4px' }}>
              <Calendar size={14} />
              <span>Journey Date:</span>
            </div>

            <button
              onClick={() => setSelectedDate(todayStr)}
              style={{
                padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,
                background: selectedDate === todayStr ? 'var(--accent)' : 'var(--background)',
                color: selectedDate === todayStr ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border)', cursor: 'pointer'
              }}
            >
              Today
            </button>

            <button
              onClick={() => setSelectedDate(yesterdayStr)}
              style={{
                padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,
                background: selectedDate === yesterdayStr ? 'var(--accent)' : 'var(--background)',
                color: selectedDate === yesterdayStr ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border)', cursor: 'pointer'
              }}
            >
              Yesterday
            </button>

            <button
              onClick={() => setSelectedDate(twoDaysAgoStr)}
              style={{
                padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,
                background: selectedDate === twoDaysAgoStr ? 'var(--accent)' : 'var(--background)',
                color: selectedDate === twoDaysAgoStr ? '#ffffff' : 'var(--text-secondary)',
                border: '1px solid var(--border)', cursor: 'pointer'
              }}
            >
              2 Days Ago
            </button>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              style={{
                background: 'var(--background)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            />
          </div>
        </div>

        {/* Main Grid: Map | Sidebar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.75fr)',
          gap: '24px',
          alignItems: 'start'
        }}>

          {/* Left: Map + Progress + Weather + Elevation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            <div id="map-section" style={{ height: '540px', width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <JourneyMap
                status={status || null}
                routeData={trainDetails || null}
                theme={theme}
                trainId={trainId}
              />
            </div>

            <JourneyProgressCard status={status || null} />

            <WeatherCard
              currentWeather={weather || null}
              currentStationName={status?.currentStation.name}
              nextStationName={status?.nextStation.name}
            />

            <ElevationChart
              elevation={elevation || null}
              currentDistanceKm={status?.progress.distanceTravelledKm}
            />
          </div>

          {/* Right: Analytics + Timeline + Nearby */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AnalyticsDashboard status={status || null} elevation={elevation || null} />

            <div id="timeline-section">
              <TravelTimeline
                routeData={routeForTimeline.length > 0 ? { ...trainDetails, route: routeForTimeline } as any : trainDetails}
                status={status || null}
              />
            </div>

            <NearbySection pois={pois || []} />
          </div>
        </div>
      </main>

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        trainId={trainId}
        trainName={status?.train.name || trainId}
        trainNumber={status?.train.number || trainId}
      />
    </div>
  );
};
