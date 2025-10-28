import {useCallback, useEffect, useState} from 'react';

export const useFavorites = () => {
    const [favorites, setFavorites] = useState<number[]>([]);

    useEffect(() => {
        try {
            const stored = localStorage.getItem('favorite-controls');
            if (stored) {
                const parsedFavorites = JSON.parse(stored);
                setFavorites(parsedFavorites.map((id: string | number) => Number(id)));
            }
        } catch (error) {
            console.error('Error loading favorites from localStorage:', error);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('favorite-controls', JSON.stringify(favorites));
        } catch (error) {
            console.error('Error saving favorites to localStorage:', error);
        }
    }, [favorites]);

    const addFavorite = useCallback((controlId: number) => {
        setFavorites(prev => {
            if (prev.includes(controlId)) return prev;
            return [...prev, controlId];
        });
    }, []);

    const removeFavorite = useCallback((controlId: number) => {
        setFavorites(prev => prev.filter(id => id !== controlId));
    }, []);

    const toggleFavorite = useCallback((controlId: number) => {
        setFavorites(prev =>
            prev.includes(controlId)
                ? prev.filter(id => id !== controlId)
                : [...prev, controlId]
        );
    }, []);

    const isFavorite = useCallback((controlId: number) => {
        return favorites.includes(controlId);
    }, [favorites]);

    return {
        favorites,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isFavorite
    };
};