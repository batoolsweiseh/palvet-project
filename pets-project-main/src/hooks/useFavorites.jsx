import { useCallback, useMemo, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { toast } from 'react-hot-toast';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sync with API on mount
  useEffect(() => {
    const fetchFavorites = async () => {
      const userId = localStorage.getItem('userId');
      if (!userId) return;

      try {
        const response = await api.get('/petOwner/favorites.php?type=all');
        if (response.success && response.data.favorites) {
          const ids = response.data.favorites.map(f => f.favoritable_id);
          setFavorites(ids);
          localStorage.setItem('petStoreFavorites', JSON.stringify(ids));
        }
      } catch (error) {
        console.error('[useFavorites] Error fetching favorites:', error);
        // Fallback to localStorage if API fails
        const localFavs = JSON.parse(localStorage.getItem('petStoreFavorites') || '[]');
        setFavorites(localFavs);
      }
    };

    fetchFavorites();
  }, []);

  const toggleFavorite = useCallback(async (itemId, type = 'product') => {
    const isCurrentlyFavorite = favorites.includes(itemId);
    const newFavorites = isCurrentlyFavorite
      ? favorites.filter(id => id !== itemId)
      : [...favorites, itemId];

    // Optimistic update
    setFavorites(newFavorites);
    localStorage.setItem('petStoreFavorites', JSON.stringify(newFavorites));

    try {
      if (isCurrentlyFavorite) {
        // Remove from API
        await api.delete(`/petOwner/favorites.php?type=${type}&itemId=${itemId}`, itemId);
      } else {
        // Add to API
        await api.post('/petOwner/favorites.php', {
          type: type,
          id: itemId
        });
      }
    } catch (error) {
      console.error('[useFavorites] Error toggling favorite:', error);
      // Revert on error
      setFavorites(favorites);
      localStorage.setItem('petStoreFavorites', JSON.stringify(favorites));
      toast.error('فشل تحديث المفضلة');
    }
  }, [favorites]);

  const removeFavorite = useCallback((itemId, type = 'product') => {
    toggleFavorite(itemId, type);
  }, [toggleFavorite]);

  const isFavorite = useCallback((itemId) => favorites.includes(itemId), [favorites]);

  const favoritesCount = useMemo(() => favorites.length, [favorites]);

  return {
    favorites,
    toggleFavorite,
    removeFavorite,
    isFavorite,
    favoritesCount,
    loading
  };
};
