import React, { useState, useEffect } from 'react';
import { Home, Search, MapPin, ListOrdered, Sun, Moon, Download } from 'lucide-react';

interface MobileNavigationProps {
  onGoHome: () => void;
  onOpenSearch: () => void;
  onScrollToSection?: (sectionId: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTab?: 'home' | 'map' | 'timeline' | 'search';
  isJourneyActive?: boolean;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  onGoHome,
  onOpenSearch,
  onScrollToSection,
  theme,
  toggleTheme,
  activeTab = 'home',
  isJourneyActive = false
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPWA, setCanInstallPWA] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPWA(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setCanInstallPWA(false);
      setDeferredPrompt(null);
    }
  };

  return (
    <nav className="mobile-nav-container">
      <div className="mobile-nav-inner">
        {/* Tab 1: Home */}
        <button
          onClick={onGoHome}
          className={`mobile-nav-item ${!isJourneyActive ? 'active' : ''}`}
          aria-label="Home"
        >
          <Home size={20} />
          <span>Home</span>
        </button>

        {/* Tab 2: Live Map (only visible during active train tracking) */}
        {isJourneyActive ? (
          <button
            onClick={() => onScrollToSection && onScrollToSection('map-section')}
            className={`mobile-nav-item ${activeTab === 'map' ? 'active' : ''}`}
            aria-label="Live Map"
          >
            <MapPin size={20} />
            <span>Map</span>
          </button>
        ) : null}

        {/* Tab 3: Search */}
        <button
          onClick={onOpenSearch}
          className="mobile-nav-item mobile-nav-search-btn"
          aria-label="Search Train"
        >
          <div className="mobile-search-icon-wrapper">
            <Search size={22} color="#ffffff" />
          </div>
          <span>Search</span>
        </button>

        {/* Tab 4: Station Timeline */}
        {isJourneyActive ? (
          <button
            onClick={() => onScrollToSection && onScrollToSection('timeline-section')}
            className={`mobile-nav-item ${activeTab === 'timeline' ? 'active' : ''}`}
            aria-label="Timeline"
          >
            <ListOrdered size={20} />
            <span>Timeline</span>
          </button>
        ) : null}

        {/* Tab 5: PWA Install or Theme Toggle */}
        {canInstallPWA ? (
          <button
            onClick={handleInstallPWA}
            className="mobile-nav-item pwa-install-badge"
            aria-label="Install App"
            title="Install RailGaadi PWA App"
          >
            <Download size={20} color="#34d399" />
            <span style={{ color: '#34d399', fontWeight: 700 }}>Install</span>
          </button>
        ) : (
          <button
            onClick={toggleTheme}
            className="mobile-nav-item"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} color="#f59e0b" /> : <Moon size={20} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        )}
      </div>
    </nav>
  );
};
