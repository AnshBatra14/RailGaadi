import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './pages/HomePage';
import { TrainJourneyPage } from './pages/TrainJourneyPage';
import { Navbar } from './components/common/Navbar';
import { TrainSearchModal } from './components/search/TrainSearchModal';
import { MobileNavigation } from './components/common/MobileNavigation';
import { useRecentSearches } from './hooks/useRecentSearches';
import { useFavourites } from './hooks/useFavourites';
import './styles/index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10000,
      retry: 1
    }
  }
});

export const AppContent: React.FC = () => {
  const [selectedTrainId, setSelectedTrainId] = useState<string | null>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/train/')) return path.replace('/train/', '');
    if (path.startsWith('/track/')) return path.replace('/track/', '');
    return '12951'; // Default train (Mumbai Rajdhani)
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('railgaadi_theme') as 'light' | 'dark') || 'light';
  });

  const { recent, addRecent, clearRecent } = useRecentSearches();
  const { favourites, toggleFavourite, isFavourite } = useFavourites();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('railgaadi_theme', theme);
  }, [theme]);

  // Shortcut key (Cmd+K / Ctrl+K) to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSelectTrain = (id: string) => {
    setSelectedTrainId(id);
    window.history.pushState({}, '', `/train/${id}`);
  };

  const handleGoHome = () => {
    setSelectedTrainId(null);
    window.history.pushState({}, '', '/');
  };

  const handleScrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {selectedTrainId ? (
        <TrainJourneyPage
          trainId={selectedTrainId}
          onOpenSearch={() => setIsSearchOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
          isFavourite={isFavourite(selectedTrainId)}
          onToggleFavourite={() => toggleFavourite(selectedTrainId)}
          favouriteCount={favourites.length}
        />
      ) : (
        <div>
          <Navbar
            onOpenSearch={() => setIsSearchOpen(true)}
            theme={theme}
            toggleTheme={toggleTheme}
            favouriteCount={favourites.length}
          />
          <HomePage
            onOpenSearch={() => setIsSearchOpen(true)}
            onSelectTrain={handleSelectTrain}
            recentSearches={recent}
          />
        </div>
      )}

      {/* Mobile Floating Bottom Navigation & PWA Installer */}
      <MobileNavigation
        onGoHome={handleGoHome}
        onOpenSearch={() => setIsSearchOpen(true)}
        onScrollToSection={handleScrollToSection}
        theme={theme}
        toggleTheme={toggleTheme}
        activeTab={selectedTrainId ? 'map' : 'home'}
        isJourneyActive={!!selectedTrainId}
      />

      {/* Global Search Modal */}
      <TrainSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectTrain={handleSelectTrain}
        recentSearches={recent}
        onAddRecent={addRecent}
        onClearRecent={clearRecent}
      />
    </div>
  );
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
