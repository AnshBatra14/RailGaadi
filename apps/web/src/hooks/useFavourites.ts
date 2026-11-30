import { useState, useEffect } from 'react';

const FAVOURITES_KEY = 'railgaadi_favourite_trains';

export const useFavourites = () => {
  const [favourites, setFavourites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVOURITES_KEY);
      return stored ? JSON.parse(stored) : ['12951', '12002'];
    } catch {
      return ['12951'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
    } catch (e) {
      console.error(e);
    }
  }, [favourites]);

  const toggleFavourite = (trainId: string) => {
    setFavourites(prev =>
      prev.includes(trainId) ? prev.filter(id => id !== trainId) : [...prev, trainId]
    );
  };

  const isFavourite = (trainId: string) => favourites.includes(trainId);

  return { favourites, toggleFavourite, isFavourite };
};
