import React, { useState } from 'react';
import { Compass, Waves, Mountain, Landmark, Building } from 'lucide-react';
import type { NearbyPOIItem } from '../../services/api';

interface NearbySectionProps {
  pois: NearbyPOIItem[];
}

export const NearbySection: React.FC<NearbySectionProps> = ({ pois }) => {
  const [filter, setFilter] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Places' },
    { id: 'river', label: 'Rivers & Waterways' },
    { id: 'mountain', label: 'Mountains & Ghats' },
    { id: 'bridge', label: 'Bridges & Tunnels' },
    { id: 'attraction', label: 'Attractions & Cities' }
  ];

  const filteredPOIs = filter === 'all'
    ? pois
    : pois.filter(p => p.type === filter || (filter === 'attraction' && (p.type === 'attraction' || p.type === 'city' || p.type === 'monument')));

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'river':
      case 'lake':
        return <Waves size={16} color="var(--info)" />;
      case 'mountain':
      case 'ghat':
        return <Mountain size={16} color="var(--accent)" />;
      case 'bridge':
      case 'tunnel':
        return <Landmark size={16} color="var(--warning)" />;
      default:
        return <Building size={16} color="var(--success)" />;
    }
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
            <Compass size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Geographic Points of Interest</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>OpenStreetMap & Overpass Geospatial Engine</span>
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
        {categories.map(c => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-pill)',
              fontSize: '12px',
              fontWeight: 600,
              border: '1px solid var(--border)',
              background: filter === c.id ? 'var(--accent)' : 'var(--background)',
              color: filter === c.id ? '#ffffff' : 'var(--text-secondary)',
              transition: 'all 0.2s ease'
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
        {filteredPOIs.length > 0 ? (
          filteredPOIs.map(p => (
            <div
              key={p.id}
              style={{
                background: 'var(--background)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {getCategoryIcon(p.type)}
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>{p.type}</span>
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--info-bg)',
                    color: 'var(--info)'
                  }}>
                    {p.distanceKm} km away
                  </span>
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {p.name}
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {p.description}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: '24px', color: 'var(--text-tertiary)', textAlign: 'center', gridColumn: '1 / -1' }}>
            Nothing notable in this category nearby right now.
          </div>
        )}
      </div>
    </div>
  );
};
