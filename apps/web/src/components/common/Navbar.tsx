import React from 'react';
import { Train, Search, Star, Sun, Moon, Share2, RefreshCw } from 'lucide-react';

interface NavbarProps {
  onOpenSearch: () => void;
  onSelectFavourite?: () => void;
  onShare?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTrainNumber?: string;
  activeTrainName?: string;
  favouriteCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onSelectFavourite,
  onShare,
  onRefresh,
  isRefreshing,
  theme,
  toggleTheme,
  activeTrainNumber,
  activeTrainName,
  favouriteCount = 0
}) => {
  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* Brand & Active Train badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'var(--text-primary)' }}>
          <div style={{
            background: 'var(--accent)',
            color: '#ffffff',
            padding: '8px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Train size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1 }}>RailGaadi</h1>
            <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: 500 }}>Live Journey Companion</span>
          </div>
        </a>

        {activeTrainNumber && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 12px',
            background: 'var(--info-bg)',
            color: 'var(--info)',
            borderRadius: 'var(--radius-pill)',
            fontSize: '13px',
            fontWeight: 600
          }}>
            <span>#{activeTrainNumber}</span>
            <span style={{ opacity: 0.5 }}>•</span>
            <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeTrainName}</span>
          </div>
        )}
      </div>

      {/* Center Search Bar trigger */}
      <button
        onClick={onOpenSearch}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 16px',
          background: 'var(--background)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-pill)',
          color: 'var(--text-secondary)',
          fontSize: '14px',
          width: '280px',
          justifyContent: 'space-between',
          transition: 'all 0.2s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Search size={16} />
          <span>Search train number/name...</span>
        </div>
        <kbd style={{
          fontSize: '11px',
          padding: '2px 6px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          color: 'var(--text-tertiary)'
        }}>⌘K</kbd>
      </button>

      {/* Action Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {onRefresh && (
          <button
            onClick={onRefresh}
            title="Refresh Live Status"
            style={{
              padding: '8px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border)'
            }}
          >
            <RefreshCw size={18} style={{ animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        )}

        {onShare && (
          <button
            onClick={onShare}
            title="Share Live Journey"
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: '1px solid var(--border)',
              fontSize: '13px',
              fontWeight: 500
            }}
          >
            <Share2 size={16} />
            <span>Share</span>
          </button>
        )}

        {onSelectFavourite && (
          <button
            onClick={onSelectFavourite}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: '1px solid var(--border)',
              fontSize: '13px',
              fontWeight: 500
            }}
          >
            <Star size={16} fill="none" color="var(--warning)" />
            <span>Favourites</span>
            {favouriteCount > 0 && (
              <span style={{
                background: 'var(--warning-bg)',
                color: 'var(--warning)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '11px',
                fontWeight: 700
              }}>{favouriteCount}</span>
            )}
          </button>
        )}

        <button
          onClick={toggleTheme}
          title="Toggle Dark/Light Mode"
          style={{
            padding: '8px',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid var(--border)'
          }}
        >
          {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
