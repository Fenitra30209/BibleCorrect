// app/(tabs)/bible.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SectionList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Header, BookCard } from '../../components';
import { getBooks, Book } from '../../constants/BibleData';
import Colors from '../../constants/Colors';

type Testament = 'all' | 'old' | 'new';

function groupByCategory(books: Book[], oldLabel: string, newLabel: string) {
  const map: Record<string, Book[]> = {};
  for (const book of books) {
    const cat = book.testament === 'old' ? oldLabel : newLabel;
    if (!map[cat]) map[cat] = [];
    map[cat].push(book);
  }
  return Object.entries(map).map(([title, data]) => ({ title, data }));
}

export default function BibleScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ testament?: string }>();
  const [testament, setTestament] = useState<Testament>((params.testament as Testament) ?? 'all');

  const allBooks = getBooks() ?? [];

  const filtered = testament === 'all'
    ? allBooks
    : allBooks.filter(b => b.testament === testament);

  const sections = groupByCategory(
    filtered,
    t('bible.oldTestament'),
    t('bible.newTestament'),
  );

  return (
    <View style={styles.screen}>
      <Header title={t('bible.title')} subtitle={t('bible.subtitle')} />

      {/* Testament Filter */}
      <View style={styles.filterRow}>
        {(['all', 'old', 'new'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filterBtn, testament === tab && styles.filterBtnActive]}
            onPress={() => setTestament(tab)}
          >
            <Text style={[styles.filterLabel, testament === tab && styles.filterLabelActive]}>
              {t(`bible.${tab}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => router.push(`/chapters/${item.id}`)}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{section.title}</Text>
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: Colors.surfaceBlue,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  filterBtnActive: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterLabelActive: {
    color: Colors.white,
  },
  list: {
    paddingBottom: 80,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  sectionHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
});