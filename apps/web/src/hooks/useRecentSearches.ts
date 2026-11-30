import { useState, useEffect } from 'react';
import type { TrainSearchResult } from '../services/api';

const STORAGE_KEY = 'railgaadi_recent_searches';

export const useRecentSearches = () => {
  const [recent, setRecent] = useState<TrainSearchResult[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [
        { id: '12951', number: '12951', name: 'Mumbai Rajdhani Express', origin: 'Mumbai Central', destination: 'New Delhi' },
        { id: '12002', number: '12002', name: 'New Delhi - Bhopal Shatabdi', origin: 'New Delhi', destination: 'Rani Kamlapati' }
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
    } catch (e) {
      console.error(e);
    }
  }, [recent]);

  const addRecent = (train: TrainSearchResult) => {
    setRecent(prev => {
      const filtered = prev.filter(t => t.id !== train.id);
      return [train, ...filtered].slice(0, 10);
    });
  };

  const clearRecent = () => setRecent([]);

  return { recent, addRecent, clearRecent };
};
