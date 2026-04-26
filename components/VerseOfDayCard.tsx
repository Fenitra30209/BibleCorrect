import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { getBook } from '../constants/BibleData';
import Colors from '../constants/Colors';

interface VerseOfDayProps {
  bookId: number;
  chapter: number;
  verse: number;
  text: string;
  onPress?: () => void;
}

const VerseOfDayCard: React.FC<VerseOfDayProps> = ({
  bookId,
  chapter,
  verse,
  text,
  onPress,
}) => {
  const { t, i18n } = useTranslation();

  // Relit le nom du livre dans la langue active
  const book = getBook(bookId, i18n.language);  // ← lang ajouté
  const reference = book
    ? `${book.name} ${chapter}:${verse}`
    : `${chapter}:${verse}`;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {/* Background decorative elements */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      <View style={styles.badge}>
        <Text style={styles.badgeText}>✦ {t('common.verseOfDay').toUpperCase()}</Text>
      </View>

      <Text style={styles.verseText}>"{text}"</Text>

      <View style={styles.referenceRow}>
        <View style={styles.referenceLine} />
        <Text style={styles.reference}>{reference}</Text>
        <View style={styles.referenceLine} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 20,
    padding: 24,
    overflow: 'hidden',
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  decorCircle1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryLight,
    opacity: 0.3,
    top: -50,
    right: -40,
  },
  decorCircle2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.accent,
    opacity: 0.15,
    bottom: -30,
    left: 20,
  },
  badge: {
    backgroundColor: Colors.gold + '30',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.gold + '50',
  },
  badgeText: {
    color: Colors.goldLight,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  verseText: {
    fontFamily: 'serif',
    fontSize: 17,
    lineHeight: 28,
    color: Colors.white,
    fontStyle: 'italic',
    marginBottom: 18,
    zIndex: 1,
  },
  referenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  referenceLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.accentLight + '40',
  },
  reference: {
    color: Colors.accentLight,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginHorizontal: 10,
  },
});

export default VerseOfDayCard;