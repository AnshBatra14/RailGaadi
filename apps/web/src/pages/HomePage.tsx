import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, Sparkles, History, Train, TrendingUp, Clock, Zap, MapPin } from 'lucide-react';
import type { TrainSearchResult } from '../services/api';

// Popular/notable Indian trains for quick access
const POPULAR_TRAINS = [
  { id: '12951', number: '12951', name: 'Mumbai Tejas Rajdhani', origin: 'Mumbai Central', destination: 'New Delhi', category: 'Rajdhani' },
  { id: '12002', number: '12002', name: 'New Delhi Shatabdi', origin: 'New Delhi', destination: 'Bhopal', category: 'Shatabdi' },
  { id: '12301', number: '12301', name: 'Howrah Rajdhani', origin: 'Howrah', destination: 'New Delhi', category: 'Rajdhani' },
  { id: '12626', number: '12626', name: 'Kerala Express', origin: 'New Delhi', destination: 'Thiruvananthapuram', category: 'Express' },
  { id: '22691', number: '22691', name: 'Rajdhani Express', origin: 'KSR Bengaluru', destination: 'Hazrat Nizamuddin', category: 'Rajdhani' },
  { id: '12259', number: '12259', name: 'Sealdah Duronto', origin: 'Sealdah', destination: 'New Delhi', category: 'Duronto' },
];

const CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
  Rajdhani: { bg: '#1a2a4a', color: '#60a5fa' },
  Shatabdi: { bg: '#1a3a2a', color: '#34d399' },
  Duronto: { bg: '#2a1a3a', color: '#a78bfa' },
  Express: { bg: '#2a1a1a', color: '#f87171' },
  default: { bg: '#1a1a2a', color: '#94a3b8' },
};

const FEATURE_CARDS = [
  { icon: <MapPin size={22} />, title: 'Live Map Tracking', desc: 'Precise GPS-grade position on an immersive MapLibre 3D map.' },
  { icon: <TrendingUp size={22} />, title: 'Elevation Profile', desc: 'Real terrain chart powered by OpenTopography SRTM data.' },
  { icon: <Zap size={22} />, title: 'Real-Time Telemetry', desc: 'Speed, delay, next station ETA updated every 30 seconds.' },
  { icon: <Clock size={22} />, title: 'Journey Timeline', desc: 'Full station schedule with actual vs scheduled timing.' },
];

interface HomePageProps {
  onOpenSearch: () => void;
  onSelectTrain: (trainId: string) => void;
  recentSearches: TrainSearchResult[];
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenSearch,
  onSelectTrain,
  recentSearches
}) => {
  const [liveStatusMap, setLiveStatusMap] = useState<Record<string, { state: string; delay: number }>>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // Fetch quick status for popular trains on load
  useEffect(() => {
    let isMounted = true;
    const fetchStatus = async () => {
      try {
        // Try to get live status for a few trains to show real data
        const subset = POPULAR_TRAINS.slice(0, 3);
        const statusResults = await Promise.allSettled(
          subset.map(t =>
            fetch(`http://localhost:3001/api/v1/trains/${t.id}/status`)
              .then(r => r.json())
              .then(data => ({ id: t.id, state: data.status?.state || 'ON TIME', delay: data.status?.delayMinutes || 0 }))
          )
        );
        if (!isMounted) return;
        const map: Record<string, { state: string; delay: number }> = {};
        statusResults.forEach((r) => {
          if (r.status === 'fulfilled') {
            map[r.value.id] = { state: r.value.state, delay: r.value.delay };
          }
        });
        setLiveStatusMap(map);
      } catch {
        // silently fail - not critical
      }
    };
    fetchStatus();
    return () => { isMounted = false; };
  }, []);

  const getStatusBadge = (trainId: string) => {
    const s = liveStatusMap[trainId];
    if (!s) return null;
    const isDelayed = s.state === 'DELAYED' || s.delay > 0;
    return {
      label: isDelayed ? `+${s.delay}m Late` : 'On Time',
      bg: isDelayed ? 'rgba(251,146,60,0.15)' : 'rgba(52,211,153,0.15)',
      color: isDelayed ? '#fb923c' : '#34d399'
    };
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>

      {/* ─── Hero Section ─── */}
      <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 56px auto' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '6px 18px',
          background: 'linear-gradient(135deg, rgba(96,165,250,0.15), rgba(167,139,250,0.15))',
          border: '1px solid rgba(96,165,250,0.3)',
          color: '#60a5fa',
          borderRadius: '999px',
          fontSize: '13px', fontWeight: 600, letterSpacing: '0.04em',
          marginBottom: '24px'
        }}>
          <Sparkles size={15} />
          <span>Powered by RailRadar · Live Data Engine</span>
          <span style={{
            display: 'inline-block', width: '7px', height: '7px',
            borderRadius: '50%', background: '#34d399',
            animation: 'pulse 2s infinite', marginLeft: '4px'
          }} />
        </div>

        <h1 style={{
          fontSize: 'clamp(32px, 5vw, 52px)',
          fontWeight: 900,
          letterSpacing: '-0.035em',
          lineHeight: 1.1,
          color: 'var(--text-primary)',
          marginBottom: '20px'
        }}>
          Track Any Train in{' '}
          <span style={{
            background: 'linear-gradient(135deg, #60a5fa, #a78bfa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>India</span>
          <br />in Real Time
        </h1>

        <p style={{
          fontSize: '17px', color: 'var(--text-secondary)',
          lineHeight: 1.7, marginBottom: '36px', maxWidth: '560px', margin: '0 auto 36px'
        }}>
          Live GPS tracking, elevation profiles, weather intelligence, and journey analytics for every Indian Railways train — no refresh needed.
        </p>

        {/* Hero Search Trigger */}
        <div
          onClick={onOpenSearch}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenSearch()}
          style={{
            background: 'var(--surface)',
            border: '2px solid var(--border)',
            borderRadius: '999px',
            padding: '14px 16px 14px 24px',
            boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
            maxWidth: '600px', margin: '0 auto'
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(96,165,250,0.5)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 48px rgba(96,165,250,0.15)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 40px rgba(0,0,0,0.15)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
            <Search size={20} color="#60a5fa" />
            <span style={{ fontSize: '15px', color: 'var(--text-tertiary)', fontWeight: 500 }}>
              Enter train number (12951) or name...
            </span>
          </div>
          <button
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '14px',
              display: 'flex', alignItems: 'center', gap: '8px',
              boxShadow: '0 4px 16px rgba(59,130,246,0.4)'
            }}
          >
            <Train size={15} />
            <span>Track Live</span>
          </button>
        </div>
      </div>

      {/* ─── Features Row ─── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '48px'
      }}>
        {FEATURE_CARDS.map(f => (
          <div key={f.title} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '20px',
            display: 'flex', gap: '14px', alignItems: 'flex-start'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(96,165,250,0.15), rgba(167,139,250,0.1))',
              color: '#60a5fa',
              padding: '10px', borderRadius: '12px', flexShrink: 0
            }}>
              {f.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>{f.title}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Recent Searches ─── */}
      {recentSearches.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <History size={15} color="var(--text-tertiary)" />
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Recent Searches
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {recentSearches.map(t => (
              <button
                key={t.id}
                onClick={() => onSelectTrain(t.id)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '999px',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  transition: 'all 0.15s ease',
                  color: 'var(--text-primary)'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#3b82f6'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
              >
                <span style={{ fontWeight: 700, fontSize: '12px', color: '#60a5fa' }}>#{t.number}</span>
                <span style={{ fontSize: '13px', fontWeight: 500 }}>{t.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Popular Trains Grid ─── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Flagship Journeys
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
              Quick access to India's most tracked trains
            </p>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '5px 12px', borderRadius: '999px',
            background: 'rgba(52,211,153,0.1)', color: '#34d399',
            fontSize: '12px', fontWeight: 700
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
            Live Data
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '18px'
        }}>
          {POPULAR_TRAINS.map(t => {
            const catStyle = CATEGORY_COLORS[t.category] || CATEGORY_COLORS.default;
            const badge = getStatusBadge(t.id);
            const isHovered = hoveredCard === t.id;

            return (
              <div
                key={t.id}
                onClick={() => onSelectTrain(t.id)}
                onMouseEnter={() => setHoveredCard(t.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  background: 'var(--surface)',
                  border: isHovered ? '1px solid rgba(96,165,250,0.4)' : '1px solid var(--border)',
                  borderRadius: '20px',
                  padding: '22px',
                  cursor: 'pointer',
                  boxShadow: isHovered ? '0 8px 32px rgba(96,165,250,0.1)' : 'var(--shadow-sm)',
                  transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
                  transition: 'all 0.2s ease',
                  display: 'flex', flexDirection: 'column', gap: '16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      padding: '4px 10px',
                      background: catStyle.bg,
                      color: catStyle.color,
                      borderRadius: '8px',
                      fontSize: '11px', fontWeight: 700
                    }}>
                      #{t.number}
                    </span>
                    <span style={{
                      padding: '3px 8px',
                      background: 'var(--background)',
                      color: 'var(--text-tertiary)',
                      borderRadius: '6px',
                      fontSize: '10px', fontWeight: 600,
                      textTransform: 'uppercase', letterSpacing: '0.06em'
                    }}>
                      {t.category}
                    </span>
                  </div>
                  {badge && (
                    <span style={{
                      padding: '3px 8px', borderRadius: '999px',
                      background: badge.bg, color: badge.color,
                      fontSize: '11px', fontWeight: 700
                    }}>
                      {badge.label}
                    </span>
                  )}
                </div>

                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px', lineHeight: 1.3 }}>
                    {t.name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span>{t.origin}</span>
                    <ArrowRight size={12} color="var(--text-tertiary)" />
                    <span>{t.destination}</span>
                  </div>
                </div>

                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  paddingTop: '12px', borderTop: '1px solid var(--border)',
                  fontSize: '13px', fontWeight: 600,
                  color: isHovered ? '#60a5fa' : 'var(--text-secondary)',
                  transition: 'color 0.2s ease'
                }}>
                  <span>Track Live Journey</span>
                  <ArrowRight size={15} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};
