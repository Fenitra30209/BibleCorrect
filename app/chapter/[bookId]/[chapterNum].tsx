import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

import { getBook, getChapter } from '../../../constants/BibleData';
import { useBible } from '../../../hooks/useBible';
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

  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const lang = i18n.language;

  const book = getBook(Number(bookId), lang);
  const chapter = getChapter(Number(bookId), Number(chapterNum), lang);

  // Enregistrer dans l'historique à l'ouverture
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
        {/* Décoration circulaire */}
        <View style={styles.heroDecor} />

        {/* Bouton retour (icône) à gauche */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => { stopReading(); router.back(); }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={26} color={Colors.accentLight} />
        </TouchableOpacity>

        {/* Titre centré */}
        <View style={styles.titleBlock}>
          <Text style={styles.bookName} numberOfLines={1}>{book.name}</Text>
        </View>

        {/* Numéro de chapitre à droite */}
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
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.verseRow,
              index === currentVerseIndex && isPlaying ? styles.activeVerse : null,
            ]}
          >
            <Text style={styles.verseNum}>{item.verse}</Text>
            <Text style={styles.verseText}>{item.text}</Text>
          </View>
        )}
      />

      {/* ── BARRE AUDIO FIXE EN BAS ── */}
      <View style={styles.audioBar}>
        {/* Statut de lecture */}
        <Text style={styles.audioStatus}>
          {isPlaying
            ? `Verset ${currentVerseIndex + 1} en cours`
            : isPaused
            ? 'En pause'
            : 'Prêt à lire'}
        </Text>

        {/* Boutons */}
        <View style={styles.audioControls}>
          {/* Bouton Stop / Restart */}
          <TouchableOpacity
            style={[styles.audioBtn, styles.audioBtnSecondary]}
            onPress={stopReading}
          >
            <Ionicons name="stop" size={22} color={Colors.primary} />
          </TouchableOpacity>

          {/* Bouton Play / Pause / Resume — bouton principal */}
          {!isPlaying && !isPaused && (
            <TouchableOpacity
              style={[styles.audioBtn, styles.audioBtnPrimary]}
              onPress={startReading}
            >
              <Ionicons name="play" size={26} color="#fff" />
            </TouchableOpacity>
          )}
          {isPlaying && (
            <TouchableOpacity
              style={[styles.audioBtn, styles.audioBtnPrimary]}
              onPress={pauseReading}
            >
              <Ionicons name="pause" size={26} color="#fff" />
            </TouchableOpacity>
          )}
          {isPaused && (
            <TouchableOpacity
              style={[styles.audioBtn, styles.audioBtnPrimary]}
              onPress={resumeReading}
            >
              <Ionicons name="play" size={26} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  /* ── EN-TÊTE ── */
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
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  bookName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.white,
  },
  chapterBadge: {
    alignItems: 'center',
    minWidth: 48,
  },
  chapterLabel: {
    fontSize: 10,
    color: Colors.accentLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chapterNum: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
    lineHeight: 26,
  },

  /* ── LISTE ── */
  list: {
    padding: 16,
    paddingBottom: 110, // espace pour la barre audio
  },
  verseRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  activeVerse: {
    backgroundColor: Colors.primary + '15',
    borderRadius: 8,
    padding: 6,
  },
  verseNum: {
    width: 28,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  verseText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 26,
    color: Colors.text,
  },

  /* ── BARRE AUDIO ── */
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
  audioStatus: {
    fontSize: 13,
    color: Colors.text,
    opacity: 0.7,
    flex: 1,
  },
  audioControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  audioBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
  },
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
});