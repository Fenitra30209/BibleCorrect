import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Book } from '../constants/BibleData';
import Colors from '../constants/Colors';

interface BookCardProps {
  book: Book;
  onPress: () => void;
}

const TESTAMENT_COLOR: Record<string, string> = {
  old: Colors.primaryLight,
  new: Colors.accent,
};

const BookCard: React.FC<BookCardProps> = ({ book, onPress }) => {
  const { t } = useTranslation();
  const accentColor = TESTAMENT_COLOR[book.testament] ?? Colors.primaryLight;
  const chapterCount = book.chapters.length;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.shortNameBadge, { backgroundColor: accentColor }]}>
        <Text style={styles.shortName}>{book.abbreviation}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{book.name}</Text>
        <Text style={styles.meta}>
          {chapterCount} {t('bible.chapters').toLowerCase()} ·{' '}
          {t(book.testament === 'old' ? 'common.oldTestament' : 'common.newTestament')}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  shortNameBadge: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  shortName: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  meta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  arrow: {
    fontSize: 22,
    color: Colors.accentLight,
    fontWeight: '300',
  },
});

export default BookCard;