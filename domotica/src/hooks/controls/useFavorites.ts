import { useState, useEffect } from 'react';

export const useFavorites = () => {
    const [favorites, setFavorites] = useState<number[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('favorite-controls');
        if (stored) {
            setFavorites(JSON.parse(stored));
        }
    }, []);

    const addFavorite = (controlId: number) => {
        const newFavorites = [...favorites, controlId];
        setFavorites(newFavorites);
        localStorage.setItem('favorite-controls', JSON.stringify(newFavorites));
    };

    const removeFavorite = (controlId: number) => {
        const newFavorites = favorites.filter(id => id !== controlId);
        setFavorites(newFavorites);
        localStorage.setItem('favorite-controls', JSON.stringify(newFavorites));
    };

    const toggleFavorite = (controlId: number) => {
        if (favorites.includes(controlId)) {
            removeFavorite(controlId);
        } else {
            addFavorite(controlId);
        }
    };

    const isFavorite = (controlId: number) => favorites.includes(controlId);

    return {
        favorites,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isFavorite
    };
};