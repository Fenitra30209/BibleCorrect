import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

import { getBook, getChapter } from '../../../constants/BibleData';
import { useBible } from '../../../hooks/useBible';
import { useFavorites } from '../../../hooks/usefavorites';
import Colors from '../../../constants/Colors';
import { bibleAudioPlayer } from '@/utils/bibleAudioPlayer';

const STATUSBAR_HEIGHT =
  Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

export default function ChapterScreen() {
  const { bookId, chapterNum } = useLocalSearchParams<{
    bookId: string;
    chapterNum: string;
  }>();

  const router = useRouter();
  const { i18n } = useTranslation();
  const { addToHistory } = useBible();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedVerseIndex, setSelectedVerseIndex] = useState<number | null>(null);

  // Animation pour le toast
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const [toastMsg, setToastMsg] = useState('');

  const lang = i18n.language;
  const book = getBook(Number(bookId), lang);
  const chapter = getChapter(Number(bookId), Number(chapterNum), lang);

  useEffect(() => {
    if (bookId && chapterNum) {
      addToHistory(bookId, Number(chapterNum));
    }
  }, [bookId, chapterNum]);

  if (!book || !chapter) {
    return (
      <View style={styles.screen}>
        <Text style={{ padding: 20 }}>Chapitre introuvable</Text>
      </View>
    );
  }

  const versesText = chapter.verses.map((v) => v.text);

  useEffect(() => {
    bibleAudioPlayer.load(
      versesText,
      lang === 'fr' ? 'fr-FR' : 'en-US',
      (i) => {
        setCurrentVerseIndex(i);
        setIsPlaying(true);
        setIsPaused(false);
      }
    );
    return () => bibleAudioPlayer.stop();
  }, [bookId, chapterNum, lang]);

  // ── Toast helper ──
  const showToast = (msg: string) => {
    setToastMsg(msg);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1400),
      Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  // ── Sélection d'un verset ──
  const handleVersePress = (index: number) => {
    setSelectedVerseIndex((prev) => (prev === index ? null : index));
  };

  // ── Toggle favori ──
  const handleToggleFavorite = async (index: number) => {
    const verse = chapter.verses[index];
    const favVerse = {
      bookId: Number(bookId),
      bookName: book.name,
      chapterNum: Number(chapterNum),
      verseNum: verse.verse,
      text: verse.text,
    };
    await toggleFavorite(favVerse);
    const nowFav = isFavorite(Number(bookId), Number(chapterNum), verse.verse);
    showToast(nowFav ? '✦ Ajouté aux favoris' : 'Retiré des favoris');
    setSelectedVerseIndex(null);
  };

  // ── Audio ──
  const startReading = () => {
    bibleAudioPlayer.play(currentVerseIndex);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const pauseReading = () => {
    bibleAudioPlayer.pause();
    setIsPlaying(false);
    setIsPaused(true);
  };

  const resumeReading = () => {
    bibleAudioPlayer.resume();
    setIsPlaying(true);
    setIsPaused(false);
  };

  const stopReading = () => {
    bibleAudioPlayer.stop();
    setCurrentVerseIndex(0);
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* ── EN-TÊTE ── */}
      <View style={styles.header}>
        <View style={styles.heroDecor} />
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => { stopReading(); router.back(); }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={26} color={Colors.accentLight} />
        </TouchableOpacity>
        <View style={styles.titleBlock}>
          <Text style={styles.bookName} numberOfLines={1}>{book.name}</Text>
        </View>
        <View style={styles.chapterBadge}>
          <Text style={styles.chapterLabel}>Chap.</Text>
          <Text style={styles.chapterNum}>{chapter.chapter}</Text>
        </View>
      </View>

      {/* ── LISTE DES VERSETS ── */}
      <FlatList
        data={chapter.verses}
        keyExtractor={(item) => String(item.verse)}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const isActive = index === currentVerseIndex && isPlaying;
          const isSelected = selectedVerseIndex === index;
          const fav = isFavorite(Number(bookId), Number(chapterNum), item.verse);

          return (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleVersePress(index)}
              onLongPress={() => handleVersePress(index)}
            >
              <View
                style={[
                  styles.verseRow,
                  isActive && styles.activeVerse,
                  isSelected && styles.selectedVerse,
                ]}
              >
                <Text style={[styles.verseNum, fav && styles.verseNumFav]}>
                  {item.verse}
                </Text>
                <Text style={styles.verseText}>{item.text}</Text>

                {/* Étoile favori visible si déjà favori OU si sélectionné */}
                {(fav || isSelected) && (
                  <TouchableOpacity
                    style={styles.favBtn}
                    onPress={() => handleToggleFavorite(index)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={fav ? 'bookmark' : 'bookmark-outline'}
                      size={20}
                      color={fav ? Colors.primary : Colors.primary + '80'}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Action bar sous le verset sélectionné */}
              {isSelected && (
                <View style={styles.actionBar}>
                  <TouchableOpacity
                    style={styles.actionBarBtn}
                    onPress={() => handleToggleFavorite(index)}
                  >
                    <Ionicons
                      name={fav ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={fav ? Colors.primary : Colors.text}
                    />
                    <Text style={[styles.actionBarText, fav && { color: Colors.primary }]}>
                      {fav ? 'Retirer' : 'Favori'}
                    </Text>
                  </TouchableOpacity>

                  <View style={styles.actionBarDivider} />

                  <TouchableOpacity
                    style={styles.actionBarBtn}
                    onPress={() => {
                      // Copier le verset (à brancher sur Clipboard si besoin)
                      setSelectedVerseIndex(null);
                    }}
                  >
                    <Ionicons name="copy-outline" size={16} color={Colors.text} />
                    <Text style={styles.actionBarText}>Copier</Text>
                  </TouchableOpacity>

                  <View style={styles.actionBarDivider} />

                  <TouchableOpacity
                    style={styles.actionBarBtn}
                    onPress={() => setSelectedVerseIndex(null)}
                  >
                    <Ionicons name="close" size={16} color={Colors.text} />
                    <Text style={styles.actionBarText}>Fermer</Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />

      {/* ── BARRE AUDIO FIXE EN BAS ── */}
      <View style={styles.audioBar}>
        <Text style={styles.audioStatus}>
          {isPlaying
            ? `Verset ${currentVerseIndex + 1} en cours`
            : isPaused
            ? 'En pause'
            : 'Prêt à lire'}
        </Text>
        <View style={styles.audioControls}>
          <TouchableOpacity
            style={[styles.audioBtn, styles.audioBtnSecondary]}
            onPress={stopReading}
          >
            <Ionicons name="stop" size={22} color={Colors.primary} />
          </TouchableOpacity>

          {!isPlaying && !isPaused && (
            <TouchableOpacity style={[styles.audioBtn, styles.audioBtnPrimary]} onPress={startReading}>
              <Ionicons name="play" size={26} color="#fff" />
            </TouchableOpacity>
          )}
          {isPlaying && (
            <TouchableOpacity style={[styles.audioBtn, styles.audioBtnPrimary]} onPress={pauseReading}>
              <Ionicons name="pause" size={26} color="#fff" />
            </TouchableOpacity>
          )}
          {isPaused && (
            <TouchableOpacity style={[styles.audioBtn, styles.audioBtnPrimary]} onPress={resumeReading}>
              <Ionicons name="play" size={26} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── TOAST ── */}
      <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
        <Text style={styles.toastText}>{toastMsg}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },

  /* EN-TÊTE */
  header: {
    backgroundColor: Colors.primary,
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroDecor: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryLight,
    opacity: 0.3,
    right: -40,
    top: -40,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  bookName: { fontSize: 20, fontWeight: '700', color: Colors.white },
  chapterBadge: { alignItems: 'center', minWidth: 48 },
  chapterLabel: {
    fontSize: 10,
    color: Colors.accentLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chapterNum: { fontSize: 22, fontWeight: '800', color: Colors.white, lineHeight: 26 },

  /* LISTE */
  list: { padding: 16, paddingBottom: 110 },
  verseRow: {
    flexDirection: 'row',
    marginBottom: 4,
    borderRadius: 8,
    padding: 6,
    alignItems: 'flex-start',
  },
  activeVerse: {
    backgroundColor: Colors.primary + '15',
  },
  selectedVerse: {
    backgroundColor: Colors.primary + '10',
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  verseNum: {
    width: 28,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    paddingTop: 4,
  },
  verseNumFav: {
    color: Colors.primary,
  },
  verseText: { flex: 1, fontSize: 16, lineHeight: 26, color: Colors.text },
  favBtn: { paddingLeft: 8, paddingTop: 4 },

  /* ACTION BAR */
  actionBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 10,
    marginTop: 4,
    marginBottom: 10,
    marginLeft: 28,
    marginRight: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
  },
  actionBarBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 5,
  },
  actionBarText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
  },
  actionBarDivider: {
    width: 1,
    backgroundColor: Colors.primary + '15',
    marginVertical: 8,
  },

  /* BARRE AUDIO */
  audioBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.primary + '20',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 10,
  },
  audioStatus: { fontSize: 13, color: Colors.text, opacity: 0.7, flex: 1 },
  audioControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  audioBtn: { justifyContent: 'center', alignItems: 'center', borderRadius: 50 },
  audioBtnPrimary: {
    width: 52,
    height: 52,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  audioBtnSecondary: {
    width: 42,
    height: 42,
    backgroundColor: Colors.primary + '15',
  },

  /* TOAST */
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.3,
  },
});