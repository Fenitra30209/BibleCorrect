import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@bible_favorites';

export interface FavoriteVerse {
  id: string;           // clé unique : `${bookId}-${chapterNum}-${verseNum}`
  bookId: number;
  bookName: string;
  chapterNum: number;
  verseNum: number;
  text: string;
  addedAt: number;      // timestamp ms
}

interface UseFavoritesReturn {
  favorites: FavoriteVerse[];
  loading: boolean;
  isFavorite: (bookId: number, chapterNum: number, verseNum: number) => boolean;
  toggleFavorite: (verse: Omit<FavoriteVerse, 'id' | 'addedAt'>) => Promise<void>;
  addFavorite: (verse: Omit<FavoriteVerse, 'id' | 'addedAt'>) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
}

export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<FavoriteVerse[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Chargement initial depuis AsyncStorage ──
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setFavorites(JSON.parse(raw));
        }
      } catch (e) {
        console.error('[useFavorites] Erreur de chargement :', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Persistance à chaque changement ──
  const persist = useCallback(async (updated: FavoriteVerse[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('[useFavorites] Erreur de sauvegarde :', e);
    }
  }, []);

  // ── Vérifier si un verset est en favori ──
  const isFavorite = useCallback(
    (bookId: number, chapterNum: number, verseNum: number): boolean => {
      const id = `${bookId}-${chapterNum}-${verseNum}`;
      return favorites.some((f) => f.id === id);
    },
    [favorites]
  );

  // ── Ajouter un favori ──
  const addFavorite = useCallback(
    async (verse: Omit<FavoriteVerse, 'id' | 'addedAt'>) => {
      const id = `${verse.bookId}-${verse.chapterNum}-${verse.verseNum}`;
      // Évite les doublons
      if (favorites.some((f) => f.id === id)) return;

      const newFav: FavoriteVerse = { ...verse, id, addedAt: Date.now() };
      const updated = [newFav, ...favorites];
      setFavorites(updated);
      await persist(updated);
    },
    [favorites, persist]
  );

  // ── Retirer un favori ──
  const removeFavorite = useCallback(
    async (id: string) => {
      const updated = favorites.filter((f) => f.id !== id);
      setFavorites(updated);
      await persist(updated);
    },
    [favorites, persist]
  );

  // ── Basculer (ajouter / retirer) ──
  const toggleFavorite = useCallback(
    async (verse: Omit<FavoriteVerse, 'id' | 'addedAt'>) => {
      const id = `${verse.bookId}-${verse.chapterNum}-${verse.verseNum}`;
      if (favorites.some((f) => f.id === id)) {
        await removeFavorite(id);
      } else {
        await addFavorite(verse);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  return {
    favorites,
    loading,
    isFavorite,
    toggleFavorite,
    addFavorite,
    removeFavorite,
  };
}