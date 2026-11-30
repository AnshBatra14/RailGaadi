import React from 'react';
import { CheckCircle2, Circle, Clock, Train as TrainIcon, Navigation, ArrowDown } from 'lucide-react';
import type { TrainStatusData } from '../../services/api';

interface Station {
  id: string;
  code: string;
  name: string;
  latitude?: number;
  longitude?: number;
  distanceFromOriginKm: number;
  scheduledArrival?: string;
  scheduledDeparture?: string;
  actualArrival?: string;
  actualDeparture?: string;
  delayMinutes?: number;
  status?: 'COMPLETED' | 'CURRENT' | 'UPCOMING' | 'SKIPPED';
  platform?: string;
}

interface RouteDataLike {
  id?: string;
  number?: string;
  name?: string;
  route?: Station[];
}

interface TravelTimelineProps {
  routeData: RouteDataLike | null;
  status: TrainStatusData | null;
}

export const TravelTimeline: React.FC<TravelTimelineProps> = ({ routeData, status }) => {
  const route = routeData?.route || [];
  if (route.length === 0) return null;

  const currentDist = status?.progress.distanceTravelledKm || 0;
  const currentStationCode = status?.currentStation?.code;
  const nextStationCode = status?.nextStation?.code;
  const isAtStation = status?.status.state === 'AT STATION';

  // Identify index of current station and next station
  let currentStationIndex = -1;
  if (currentStationCode) {
    currentStationIndex = route.findIndex(st => st.code === currentStationCode);
  }

  if (currentStationIndex === -1) {
    currentStationIndex = route.findIndex((st, idx) => {
      const isLast = idx === route.length - 1;
      const nextDist = isLast ? Infinity : route[idx + 1].distanceFromOriginKm;
      return st.distanceFromOriginKm <= currentDist && nextDist > currentDist;
    });
  }

  if (currentStationIndex === -1 && route.length > 0) {
    currentStationIndex = 0;
  }

  // Next station item
  let nextStationIndex = currentStationIndex + 1;
  if (nextStationCode) {
    const foundNext = route.findIndex(st => st.code === nextStationCode);
    if (foundNext !== -1) nextStationIndex = foundNext;
  }

  const currentStationItem = route[currentStationIndex];
  const nextStationItem = nextStationIndex < route.length ? route[nextStationIndex] : null;

  // Calculate segment progress percentage between current and next station
  let segmentProgressPercent = 0;
  let kmToNextStation = 0;

  if (currentStationItem && nextStationItem) {
    const segLength = nextStationItem.distanceFromOriginKm - currentStationItem.distanceFromOriginKm;
    kmToNextStation = typeof status?.nextStationDistanceRemainingKm === 'number'
      ? status.nextStationDistanceRemainingKm
      : Math.max(0, Math.round((nextStationItem.distanceFromOriginKm - currentDist) * 10) / 10);

    if (segLength > 0) {
      const traveledInSeg = currentDist - currentStationItem.distanceFromOriginKm;
      segmentProgressPercent = Math.min(100, Math.max(0, Math.round((traveledInSeg / segLength) * 100)));
    }
  }

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '24px',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* Timeline Header Summary */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Live Journey Timeline
          </h3>
          {nextStationItem && (
            <div style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <Navigation size={13} style={{ transform: 'rotate(45deg)' }} />
              <span>
                {isAtStation
                  ? `Train at ${currentStationItem?.name || 'Station'} · Next: ${nextStationItem.name}`
                  : `Left ${currentStationItem?.name || 'Station'} · ${kmToNextStation} km remaining to ${nextStationItem.name} (${segmentProgressPercent}% en-route)`
                }
              </span>
            </div>
          )}
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: 600 }}>
          {route.length} Stations
        </span>
      </div>

      <div style={{ position: 'relative', paddingLeft: '36px', maxHeight: '560px', overflowY: 'auto' }}>
        {/* Vertical Track Line */}
        <div style={{
          position: 'absolute', left: '15px', top: '16px', bottom: '24px',
          width: '3px', background: 'linear-gradient(to bottom, #34d399 30%, #3b82f6 70%, var(--border))',
          zIndex: 1
        }} />

        {route.map((st, idx) => {
          const isCurrent = idx === currentStationIndex;
          const isNext = idx === nextStationIndex;
          const isCompleted = idx < currentStationIndex;

          return (
            <React.Fragment key={st.id || st.code || idx}>
              <div
                style={{
                  position: 'relative',
                  marginBottom: isCurrent && nextStationItem && !isAtStation ? '12px' : idx === route.length - 1 ? 0 : '24px',
                  zIndex: 2
                }}
              >
                {/* Station Node Icon */}
                <div style={{
                  position: 'absolute', left: '-36px', top: '0px',
                  width: '30px', height: '30px', borderRadius: '50%',
                  background: isCurrent && isAtStation ? '#2563eb' : isCompleted ? '#065f46' : 'var(--surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: isCurrent ? '2px solid #60a5fa' : isCompleted ? '2px solid #34d399' : '2px solid var(--border)',
                  boxShadow: isCurrent ? '0 0 12px rgba(59,130,246,0.6)' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {isCurrent && isAtStation ? (
                    <div style={{ animation: 'pulse-station 1.5s ease-in-out infinite', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <TrainIcon size={16} color="#ffffff" />
                    </div>
                  ) : isCompleted ? (
                    <CheckCircle2 size={18} color="#34d399" />
                  ) : isNext ? (
                    <Circle size={14} color="#f59e0b" style={{ fill: '#f59e0b' }} />
                  ) : (
                    <Circle size={12} color="var(--text-tertiary)" />
                  )}
                </div>

                {/* Station Card */}
                <div style={{
                  background: isCurrent
                    ? 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(59,130,246,0.05))'
                    : isNext
                    ? 'rgba(245,158,11,0.06)'
                    : 'transparent',
                  border: isCurrent
                    ? '1px solid rgba(96,165,250,0.4)'
                    : isNext
                    ? '1px solid rgba(245,158,11,0.3)'
                    : '1px solid transparent',
                  borderRadius: 'var(--radius-md)',
                  padding: isCurrent || isNext ? '12px 16px' : '0',
                  opacity: isCompleted ? 0.7 : 1,
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{
                        fontSize: '15px',
                        fontWeight: isCurrent ? 800 : isNext ? 700 : 600,
                        color: isCurrent ? '#60a5fa' : isNext ? '#f59e0b' : 'var(--text-primary)',
                        lineHeight: 1.3
                      }}>
                        {st.name}
                      </span>

                      <span style={{
                        fontSize: '11px', fontWeight: 700,
                        color: 'var(--text-tertiary)', background: 'var(--background)',
                        padding: '1px 6px', borderRadius: '4px', border: '1px solid var(--border)'
                      }}>
                        {st.code}
                      </span>

                      {/* STATION STATUS BADGES */}
                      {isCurrent && isAtStation && (
                        <span style={{
                          fontSize: '11px', fontWeight: 800,
                          padding: '3px 10px', borderRadius: '999px',
                          background: '#3b82f6', color: '#ffffff',
                          display: 'inline-flex', alignItems: 'center', gap: '4px',
                          boxShadow: '0 2px 8px rgba(59,130,246,0.4)'
                        }}>
                          <TrainIcon size={12} />
                          <span>TRAIN AT STATION</span>
                        </span>
                      )}

                      {isCurrent && !isAtStation && (
                        <span style={{
                          fontSize: '11px', fontWeight: 800,
                          padding: '3px 10px', borderRadius: '999px',
                          background: 'rgba(34,197,94,0.15)', color: '#34d399', border: '1px solid #34d39940',
                          display: 'inline-flex', alignItems: 'center', gap: '4px'
                        }}>
                          <span>TRAIN LEFT THIS STATION</span>
                        </span>
                      )}

                      {isNext && (
                        <span style={{
                          fontSize: '10px', fontWeight: 800,
                          padding: '2px 8px', borderRadius: '999px',
                          background: '#f59e0b', color: '#1c1002', letterSpacing: '0.05em'
                        }}>
                          NEXT HALT ({kmToNextStation} KM AWAY)
                        </span>
                      )}
                    </div>

                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                      {st.distanceFromOriginKm} km
                    </span>
                  </div>

                  {/* Timings */}
                  <div style={{
                    display: 'flex', gap: '14px', flexWrap: 'wrap',
                    fontSize: '12px', color: 'var(--text-secondary)'
                  }}>
                    {st.scheduledArrival && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={11} color="var(--text-tertiary)" />
                        <span style={{ color: 'var(--text-tertiary)' }}>Arr</span>
                        <span style={{ fontWeight: 600 }}>{st.scheduledArrival}</span>
                        {st.actualArrival && st.actualArrival !== st.scheduledArrival && (
                          <span style={{ color: '#fb923c', fontWeight: 600 }}>→ {st.actualArrival}</span>
                        )}
                      </div>
                    )}
                    {st.scheduledDeparture && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'var(--text-tertiary)' }}>Dep</span>
                        <span style={{ fontWeight: 600 }}>{st.scheduledDeparture}</span>
                        {st.actualDeparture && st.actualDeparture !== st.scheduledDeparture && (
                          <span style={{ color: '#fb923c', fontWeight: 600 }}>→ {st.actualDeparture}</span>
                        )}
                      </div>
                    )}
                    {st.platform && (
                      <div>
                        <span style={{ color: 'var(--text-tertiary)' }}>Platform </span>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>PF {st.platform}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* DYNAMIC MOVING TRAIN MARKER BETWEEN CURRENT & NEXT STATION */}
              {isCurrent && nextStationItem && !isAtStation && (
                <div style={{
                  position: 'relative',
                  marginTop: '12px',
                  marginBottom: '20px',
                  paddingLeft: '6px'
                }}>
                  {/* Floating Train Icon Positioned on Track according to distance */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid #60a5fa',
                    boxShadow: '0 4px 14px rgba(59,130,246,0.4)',
                    color: '#ffffff'
                  }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: '#ffffff', color: '#1d4ed8',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 0 10px rgba(255,255,255,0.8)',
                      animation: 'slide-pulse 1.2s infinite ease-in-out'
                    }}>
                      <TrainIcon size={18} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>Train En-Route</span>
                        <span style={{ fontSize: '11px', background: '#2563eb', padding: '1px 6px', borderRadius: '4px' }}>
                          {segmentProgressPercent}% of segment
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#dbeafe', fontWeight: 600, marginTop: '2px' }}>
                        Left {st.name} {status?.prevStationKmTraveled ? `(${status.prevStationKmTraveled} km traveled)` : ''} · <b style={{ color: '#ffffff' }}>{kmToNextStation} km remaining</b> to {nextStationItem.name} ({nextStationItem.code})
                      </div>
                    </div>

                    <ArrowDown size={18} color="#93c5fd" style={{ animation: 'bounce-arrow 1s infinite' }} />
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <style>{`
        @keyframes pulse-station {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.8; }
        }
        @keyframes slide-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        @keyframes bounce-arrow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(3px); }
        }
      `}</style>
    </div>
  );
};
