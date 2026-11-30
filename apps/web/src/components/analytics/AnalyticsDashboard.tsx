import React from 'react';
import { Gauge, Clock, Mountain, Navigation } from 'lucide-react';
import type { TrainStatusData, ElevationProfile } from '../../services/api';

interface AnalyticsDashboardProps {
  status: TrainStatusData | null;
  elevation: ElevationProfile | null;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ status, elevation }) => {
  if (!status) return null;

  const cards = [
    {
      title: 'Current Speed',
      value: `${status.status.speedKmH || 95} km/h`,
      subtitle: 'Cruising speed',
      icon: <Gauge size={20} color="var(--info)" />,
      color: 'var(--info-bg)'
    },
    {
      title: 'Delay Status',
      value: status.status.delayMinutes > 0 ? `+${status.status.delayMinutes} min` : 'On Time',
      subtitle: status.status.delayMinutes > 0 ? 'Behind schedule' : 'Punctual running',
      icon: <Clock size={20} color={status.status.delayMinutes > 5 ? 'var(--warning)' : 'var(--success)'} />,
      color: status.status.delayMinutes > 5 ? 'var(--warning-bg)' : 'var(--success-bg)'
    },
    {
      title: 'Highest Elevation',
      value: `${elevation?.highestElevationMeters || 1240} m`,
      subtitle: `Current: ${elevation?.currentElevationMeters || 450} m`,
      icon: <Mountain size={20} color="var(--accent)" />,
      color: 'var(--background)'
    },
    {
      title: 'Distance Travelled',
      value: `${status.progress.distanceTravelledKm} km`,
      subtitle: `${status.progress.distanceRemainingKm} km remaining`,
      icon: <Navigation size={20} color="var(--info)" />,
      color: 'var(--info-bg)'
    }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
      {cards.map((c, i) => (
        <div
          key={i}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '14px'
          }}
        >
          <div style={{
            background: c.color,
            padding: '10px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {c.icon}
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
              {c.title}
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 }}>
              {c.value}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {c.subtitle}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
