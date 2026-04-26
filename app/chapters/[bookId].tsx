// app/chapters/[bookId].tsx
import React from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { getBook } from '../../constants/BibleData';
import Colors from '../../constants/Colors';

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

export default function ChaptersScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const router = useRouter();
  const book = getBook(Number(bookId));

  if (!book) {
    return (
      <View style={styles.screen}>
        <Text style={{ color: Colors.text, padding: 20 }}>Livre introuvable.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* ── EN-TÊTE ── */}
      <View style={styles.hero}>
        <View style={styles.heroDecor} />

        {/* Bouton retour (icône) à gauche */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={26} color={Colors.accentLight} />
        </TouchableOpacity>

        {/* Nom du livre centré */}
        <View style={styles.titleBlock}>
          <Text style={styles.bookName} numberOfLines={1}>{book.name}</Text>
        </View>

        {/* Nombre de chapitres à droite */}
        <View style={styles.chapterBadge}>
          <Text style={styles.chapterCount}>{book.chapters.length}</Text>
          <Text style={styles.chapterLabel}>chap.</Text>
        </View>
      </View>

      <FlatList
        data={book.chapters}
        keyExtractor={(item) => String(item.chapter)}
        numColumns={4}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chapterBtn}
            onPress={() => router.push(`/chapter/${bookId}/${item.chapter}`)}
            activeOpacity={0.8}
          >
            <Text style={styles.chapterNum}>{item.chapter}</Text>
            <Text style={styles.verseCount}>{item.verses.length}v</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  /* ── EN-TÊTE ── */
  hero: {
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
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.primaryLight,
    opacity: 0.3,
    right: -60,
    top: -60,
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
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
  },
  chapterBadge: {
    alignItems: 'center',
    minWidth: 48,
  },
  chapterCount: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
    lineHeight: 26,
  },
  chapterLabel: {
    fontSize: 10,
    color: Colors.accentLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  /* ── GRILLE ── */
  grid: {
    padding: 16,
    gap: 10,
  },
  chapterBtn: {
    flex: 1,
    margin: 5,
    aspectRatio: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  chapterNum: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  verseCount: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
});