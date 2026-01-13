import { useState, useEffect, useCallback } from 'react';
import { toggleFavorite as dbToggle, getFavorites as dbGet, isSongFavorite as dbIs } from '../database/favorites';

// Simple pub-sub for cross-component sync
const listeners = new Set<(songId: string, isFav: boolean) => void>();

export function useFavorites() {
    const [favorites, setFavorites] = useState<Set<string>>(new Set());

    const loadFavorites = useCallback(async () => {
        const favs = await dbGet();
        setFavorites(new Set(favs.map((f: any) => f.id)));
    }, []);

    useEffect(() => {
        loadFavorites();

        const listener = (songId: string, isFav: boolean) => {
            setFavorites(prev => {
                const next = new Set(prev);
                if (isFav) next.add(songId);
                else next.delete(songId);
                return next;
            });
        };

        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, [loadFavorites]);

    const toggle = async (songId: string) => {
        const isFav = await dbToggle(songId);
        listeners.forEach(l => l(songId, isFav));
        return isFav;
    };

    return { favorites, toggle, isSongFavorite: dbIs };
}
