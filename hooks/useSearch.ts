import { useState, useCallback } from 'react';
import { getBooks } from '../constants/BibleData';

export type SearchResult = {
  book: number;
  chapter: number;
  verse: number;
  text: string;
};

export const useSearch = (lang = 'en') => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const search = useCallback((text: string) => {
    setQuery(text);
    if (text.length < 3) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    const lower = text.toLowerCase();
    const found: SearchResult[] = [];

    const books = getBooks(lang);
    for (const book of books) {
      for (const chapter of book.chapters) {
        for (const verse of chapter.verses) {
          if (verse.text.toLowerCase().includes(lower)) {
            found.push({
              book: book.id,
              chapter: chapter.chapter,
              verse: verse.verse,
              text: verse.text,
            });
            if (found.length >= 100) break;
          }
        }
        if (found.length >= 100) break;
      }
      if (found.length >= 100) break;
    }

    setResults(found);
    setIsSearching(false);
  }, [lang]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return { query, results, isSearching, search, clearSearch };
};