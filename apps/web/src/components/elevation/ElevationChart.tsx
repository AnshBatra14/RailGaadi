import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Mountain } from 'lucide-react';
import type { ElevationProfile } from '../../services/api';

interface ElevationChartProps {
  elevation: ElevationProfile | null;
  currentDistanceKm?: number;
}

export const ElevationChart: React.FC<ElevationChartProps> = ({ elevation }) => {
  if (!elevation || !elevation.points || elevation.points.length === 0) {
    return (
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        textAlign: 'center',
        color: 'var(--text-tertiary)'
      }}>
        Elevation data isn't available for this route.
      </div>
    );
  }

  const data = elevation.points.map(p => ({
    distanceKm: p.distanceKm,
    elevation: p.elevationMeters
  }));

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
            <Mountain size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Route Elevation & Topography</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>OpenTopography SRTM DEM Model</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
          <div>
            <span style={{ color: 'var(--text-tertiary)' }}>Highest: </span>
            <strong style={{ color: 'var(--accent)' }}>{elevation.highestElevationMeters} m</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-tertiary)' }}>Average: </span>
            <strong style={{ color: 'var(--text-primary)' }}>{elevation.averageElevationMeters} m</strong>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="elevationGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="distanceKm" tickLine={false} axisLine={false} tickFormatter={v => `${v}km`} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
            <YAxis tickLine={false} axisLine={false} tickFormatter={v => `${v}m`} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div style={{
                      background: 'var(--surface-elevated)',
                      border: '1px solid var(--border)',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '12px',
                      boxShadow: 'var(--shadow-md)'
                    }}>
                      <div style={{ color: 'var(--text-tertiary)' }}>Distance: {payload[0].payload.distanceKm} km</div>
                      <div style={{ fontWeight: 700, color: 'var(--info)' }}>Elevation: {payload[0].value} meters</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area type="monotone" dataKey="elevation" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#elevationGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
