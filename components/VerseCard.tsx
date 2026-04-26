// hooks/useSearch.ts
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getBooks, Book } from '../constants/BibleData';

export interface SearchResult {
  bookId: number;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
}

export function useSearch() {
  const { i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Reset automatique quand la langue change
  useEffect(() => {
    setQuery('');
    setResults([]);
  }, [i18n.language]);

  const search = useCallback(
    (text: string) => {
      setQuery(text);
      if (text.trim().length < 3) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      const lower = text.toLowerCase();
      const found: SearchResult[] = [];

      for (const book of getBooks(i18n.language)) {  // ← lang ajouté
        for (const chapter of book.chapters) {
          for (const verse of chapter.verses) {
            if (verse.text.toLowerCase().includes(lower)) {
              found.push({
                bookId:   book.id,
                bookName: book.name,
                chapter:  chapter.chapter,
                verse:    verse.verse,
                text:     verse.text,
              });
            }
          }
        }
      }

      setResults(found);
      setIsSearching(false);
    },
    [i18n.language]
  );

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return { query, results, isSearching, search, clearSearch };
}

export default useSearch;