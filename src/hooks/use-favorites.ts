'use client';

import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'easybites-favorites';

/**
 * Favorites live in localStorage, so the first client render intentionally
 * starts empty and hydrates after mount. There is no server-side mismatch.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(stored)) {
        setFavorites(new Set(stored.filter((id): id is string => typeof id === 'string')));
      }
    } catch {
      // Browser storage can be unavailable in private mode; favorites still work in memory.
    }
  }, []);

  const toggle = useCallback((id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage write failures; this session keeps the in-memory state.
      }
      return next;
    });
  }, []);

  return { favorites, toggle };
}
