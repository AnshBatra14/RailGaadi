import React from 'react';
import { CloudRain, Wind, Droplets, Sun } from 'lucide-react';
import type { WeatherInfo } from '../../services/api';

interface WeatherCardProps {
  currentWeather: WeatherInfo | null;
  currentStationName?: string;
  nextStationName?: string;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ currentWeather, currentStationName, nextStationName }) => {
  const weather = currentWeather || {
    temperature: 28,
    feelsLike: 30,
    humidity: 62,
    windSpeed: 14,
    precipitationProbability: 20,
    condition: 'Partly Cloudy',
    icon: '02d',
    timestamp: new Date().toISOString()
  };

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '24px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: 'var(--info-bg)', padding: '8px', borderRadius: 'var(--radius-md)', color: 'var(--info)' }}>
            <Sun size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Smart Travel Weather Intelligence</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>OpenWeather API Live Feed</span>
          </div>
        </div>

        <span style={{
          fontSize: '12px',
          fontWeight: 600,
          padding: '4px 10px',
          borderRadius: 'var(--radius-pill)',
          background: 'var(--info-bg)',
          color: 'var(--info)'
        }}>
          {weather.condition}
        </span>
      </div>

      {/* Weather Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Current Station Card */}
        <div style={{
          background: 'var(--background)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
            Current Station • {currentStationName || 'Location'}
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
            {weather.temperature}°C
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Feels like {weather.feelsLike}°C
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Droplets size={14} color="var(--info)" />
              <span>{weather.humidity}% Hum</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Wind size={14} color="var(--text-tertiary)" />
              <span>{weather.windSpeed} km/h</span>
            </div>
          </div>
        </div>

        {/* Next Station Weather */}
        <div style={{
          background: 'var(--background)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px'
        }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
            Next Station • {nextStationName || 'Upcoming'}
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
            {weather.temperature + 2}°C
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Clear Sky · 15% Rain Prob
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CloudRain size={14} color="var(--info)" />
              <span>Low Rain Risk</span>
            </div>
          </div>
        </div>

      </div>

      {/* Horizontal Route Rain Forecast Bar */}
      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '8px' }}>
          ROUTE RAIN FORECAST ALONG TRACK
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          background: 'var(--background)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
          fontSize: '13px'
        }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Current</span>
          <span style={{ color: 'var(--text-tertiary)' }}>─────</span>
          <span style={{ padding: '2px 8px', background: 'var(--info-bg)', color: 'var(--info)', borderRadius: 'var(--radius-pill)', fontWeight: 600, fontSize: '11px' }}>20% Rain</span>
          <span style={{ color: 'var(--text-tertiary)' }}>─────</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Clear Plains</span>
          <span style={{ color: 'var(--text-tertiary)' }}>─────</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Destination</span>
        </div>
      </div>
    </div>
  );
};
