import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBooks, getBook, getChapter, Book, Chapter } from '../constants/BibleData';

const HISTORY_KEY = 'bible_history';
const MAX_HISTORY = 20;

export type ReadingPosition = {
  book: string;
  chapter: number;
};

export type VerseOfDay = {
  bookId: number;
  chapter: number;
  verse: number;
  text: string;
};

export const useBible = () => {
  const { i18n } = useTranslation();
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [history, setHistory] = useState<ReadingPosition[]>([]);

  useEffect(() => {
    setBooks(getBooks());
    setSelectedBook(null);
    setSelectedChapter(null);
  }, [i18n.language]);

  const loadData = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch (e) {
      console.warn('Erreur chargement historique:', e);
    }
  }, []);

  const addToHistory = useCallback(async (book: string, chapter: number) => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      const current: ReadingPosition[] = stored ? JSON.parse(stored) : [];

      // Supprimer doublon si déjà présent
      const filtered = current.filter(
        (p) => !(p.book === book && p.chapter === chapter)
      );

      // Ajouter en tête
      const updated = [{ book, chapter }, ...filtered].slice(0, MAX_HISTORY);

      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      setHistory(updated);
    } catch (e) {
      console.warn('Erreur ajout historique:', e);
    }
  }, []);

  const clearHistory = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    } catch (e) {
      console.warn('Erreur suppression historique:', e);
    }
  }, []);

  const selectBook = (bookId: number) => {
    const book = getBook(bookId);
    setSelectedBook(book ?? null);
    setSelectedChapter(null);
  };

  const selectChapter = (bookId: number, chapterNum: number) => {
    const chapter = getChapter(bookId, chapterNum);
    setSelectedChapter(chapter ?? null);
  };

  const getVerseOfDay = (): VerseOfDay => {
    const fallback: VerseOfDay = {
      bookId: 43,
      chapter: 3,
      verse: 16,
      text: "Car Dieu a tant aimé le monde qu'il a donné son Fils unique.",
    };

    try {
      const allBooks = getBooks();
      if (!allBooks || allBooks.length === 0) return fallback;

      const today = new Date();
      const seed =
        today.getFullYear() * 10000 +
        (today.getMonth() + 1) * 100 +
        today.getDate();

      const bookIndex = seed % allBooks.length;
      const book = allBooks[bookIndex];
      if (!book?.chapters?.length) return fallback;

      const chapterIndex = (seed * 31) % book.chapters.length;
      const chapter = book.chapters[chapterIndex];
      if (!chapter?.verses?.length) return fallback;

      const verseIndex = (seed * 17) % chapter.verses.length;
      const verseObj = chapter.verses[verseIndex];
      if (!verseObj?.text) return fallback;

      return {
        bookId: book.id,
        chapter: chapter.chapter,
        verse: verseObj.verse,
        text: verseObj.text,
      };
    } catch (e) {
      console.warn('Erreur getVerseOfDay:', e);
      return fallback;
    }
  };

  return {
    books,
    selectedBook,
    selectedChapter,
    selectBook,
    selectChapter,
    getVerseOfDay,
    loadData,
    addToHistory,
    clearHistory,
    history,
  };
};