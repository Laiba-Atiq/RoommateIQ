import { useEffect, useState } from 'react';

// Saved rooms and people (the heart on cards), in memory until the backend exists.
const saved = new Set();
const listeners = new Set();

export function toggleFavorite(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  listeners.forEach((fn) => fn());
}

export function useFavorites() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return { has: (id) => saved.has(id), ids: [...saved], toggle: toggleFavorite };
}
