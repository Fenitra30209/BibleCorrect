// constants/BibleData.ts
const bibleEN = require('../assets/data/bible_en.json');
const bibleFR = require('../assets/data/bible_fr.json');

export type Verse = {
  verse: number;
  text: string;
};

export type Chapter = {
  chapter: number;
  verses: Verse[];
};

export type Book = {
  id: number;
  name: string;
  abbreviation: string;
  testament: 'old' | 'new';
  chapters: Chapter[];
};

export type BibleData = {
  version: string;
  language: string;
  books: Book[];
};

export const getBibleData = (lang = 'en'): BibleData =>
  lang === 'fr' ? bibleFR : bibleEN;

export const getBooks = (lang = 'en'): Book[] =>
  getBibleData(lang).books ?? [];

export const getBook = (bookId: number, lang = 'en'): Book | undefined =>
  getBooks(lang).find(b => b.id === bookId);

export const getChapter = (bookId: number, chapterNum: number, lang = 'en') =>
  getBook(bookId, lang)?.chapters.find(c => c.chapter === chapterNum);