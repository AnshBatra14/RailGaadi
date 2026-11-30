import React from 'react';
import type { TrainStatusData } from '../../services/api';
import { Clock, ShieldCheck, AlertTriangle, Calendar, Send, Train as TrainIcon, Navigation } from 'lucide-react';

interface JourneyProgressCardProps {
  status: TrainStatusData | null;
}

export const JourneyProgressCard: React.FC<JourneyProgressCardProps> = ({ status }) => {
  if (!status) return <div className="skeleton" style={{ height: '180px', width: '100%' }} />;

  const {
    progress,
    status: trainStatus,
    currentStation,
    nextStation,
    etaDestination,
    startDate,
    originDepartureTime
  } = status;

  const isDelayed = trainStatus.delayMinutes > 5;

  // Calculate exact real-time km remaining to next station
  const kmRemainingToNext = typeof status.nextStationDistanceRemainingKm === 'number'
    ? status.nextStationDistanceRemainingKm
    : (nextStation && nextStation.distanceFromOriginKm > 0)
    ? Math.max(0, Math.round((nextStation.distanceFromOriginKm - progress.distanceTravelledKm) * 10) / 10)
    : 0;

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px 24px',
      boxShadow: 'var(--shadow-md)'
    }}>
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {status.train.name}
            </h2>
            <span style={{
              fontSize: '12px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--background)',
              border: '1px solid var(--border)',
              color: '#60a5fa'
            }}>#{status.train.number}</span>
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span>{status.train.origin} → {status.train.destination}</span>
            {originDepartureTime && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#60a5fa', fontWeight: 600 }}>
                <Send size={12} /> Dep: {originDepartureTime}
              </span>
            )}
            {startDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-tertiary)' }}>
                <Calendar size={12} /> {startDate}
              </span>
            )}
          </div>
        </div>

        {/* Live Status Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 14px',
          borderRadius: 'var(--radius-pill)',
          background: isDelayed ? 'var(--warning-bg)' : 'var(--success-bg)',
          color: isDelayed ? 'var(--warning)' : 'var(--success)',
          fontWeight: 700,
          fontSize: '13px'
        }}>
          {isDelayed ? <AlertTriangle size={15} /> : <ShieldCheck size={15} />}
          <span>{isDelayed ? `DELAYED +${trainStatus.delayMinutes} MIN` : 'ON TIME'}</span>
        </div>
      </div>

      {/* Live Distance Remaining Banner */}
      {nextStation && (
        <div style={{
          marginBottom: '16px',
          padding: '10px 14px',
          background: 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(99,102,241,0.12))',
          border: '1px solid rgba(96,165,250,0.3)',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: '#3b82f6', color: '#ffffff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 10px rgba(59,130,246,0.5)'
            }}>
              <TrainIcon size={18} />
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Train Live Position · {status.segmentTotalKm ? `${status.segmentTotalKm} km segment` : ''}
              </div>
              <div style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 700 }}>
                {status.prevStationKmTraveled ? `${status.prevStationKmTraveled} km left ${currentStation.code} · ` : ''}
                <b style={{ color: '#38bdf8' }}>{kmRemainingToNext} km remaining</b> to {nextStation.name} ({nextStation.code})
              </div>
            </div>
          </div>

          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 800,
            color: '#34d399',
            display: 'flex', alignItems: 'center', gap: '4px'
          }}>
            <Navigation size={12} style={{ transform: 'rotate(45deg)' }} />
            <span>LIVE TRACKING</span>
          </div>
        </div>
      )}

      {/* Progress Bar & Percentage */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {progress.percentage}% <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>complete</span>
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
            {progress.distanceTravelledKm} km travelled · {progress.distanceRemainingKm} km remaining
          </div>
        </div>

        {/* Linear Track Progress */}
        <div style={{
          width: '100%',
          height: '10px',
          background: 'var(--background)',
          borderRadius: 'var(--radius-pill)',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          position: 'relative'
        }}>
          <div style={{
            width: `${progress.percentage}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
            borderRadius: 'var(--radius-pill)',
            transition: 'width 0.6s ease'
          }} />
        </div>
      </div>

      {/* Station Timing Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        padding: '14px 16px',
        background: 'var(--background)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            background: 'rgba(52,211,153,0.15)', border: '1px solid #34d399',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399'
          }}>
            <TrainIcon size={15} />
          </div>
          <div>
            <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
              {status.status.state === 'AT STATION' ? 'Train at Station' : `Train Left ${currentStation.code}`}
            </span>
            <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>{currentStation.name}</div>
            {currentStation.actualDeparture && (
              <div style={{ fontSize: '11px', color: '#34d399', fontWeight: 600 }}>Left Dep: {currentStation.actualDeparture}</div>
            )}
          </div>
        </div>

        <div>
          <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
            Next: {nextStation.code} ({kmRemainingToNext} KM remaining)
          </span>
          <div style={{ fontSize: '14px', fontWeight: 800, color: '#f59e0b' }}>{nextStation.name}</div>
          {nextStation.scheduledArrival && (
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Arr: {nextStation.actualArrival || nextStation.scheduledArrival}</div>
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>Destination ETA</span>
          <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--info)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
            <Clock size={14} />
            <span>{etaDestination || '10:05 AM'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
