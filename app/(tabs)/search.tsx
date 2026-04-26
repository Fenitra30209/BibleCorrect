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
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SearchBar } from '../../components';
import { useSearch } from '../../hooks/useSearch';
import { getBook } from '../../constants/BibleData';
import Colors from '../../constants/Colors';

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

export default function SearchScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { query, results, isSearching, search, clearSearch } = useSearch(lang);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('search.title')}</Text>
        <Text style={styles.headerSub}>{t('search.subtitle')}</Text>
      </View>

      <SearchBar
        value={query}
        onChangeText={search}
        onClear={clearSearch}
        autoFocus={false}
      />

      {query.length > 0 && query.length < 3 && (
        <Text style={styles.hint}>{t('search.minChars')}</Text>
      )}

      {query.length >= 3 && results.length === 0 && !isSearching && (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyText}>{t('search.noResults')}</Text>
          <Text style={styles.emptyHint}>{t('search.tryOther')}</Text>
        </View>
      )}

      {results.length > 0 && (
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {results.length} {results.length > 1 ? t('search.results') : t('search.result')}
          </Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => `${item.book}-${item.chapter}-${item.verse}`}
        renderItem={({ item }) => {
          const book = getBook(item.book, lang);
          return (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() => router.push(`/chapter/${item.book}/${item.chapter}`)}
              activeOpacity={0.85}
            >
              <View style={styles.resultRef}>
                <Text style={styles.resultRefText}>
                  {book?.name ?? item.book} {item.chapter}:{item.verse}
                </Text>
              </View>
              <Text style={styles.resultText} numberOfLines={3}>
                {item.text}
              </Text>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      {query.length === 0 && (
        <View style={styles.searchPrompt}>
          <Text style={styles.searchPromptEmoji}>✦</Text>
          <Text style={styles.searchPromptText}>{t('search.prompt')}</Text>
          <Text style={styles.searchPromptSub}>{t('search.promptSub')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: STATUSBAR_HEIGHT + 12,
    paddingBottom: 20,
    paddingHorizontal: 22,
  },
  headerTitle: {
    fontFamily: 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: Colors.white,
  },
  headerSub: {
    fontSize: 13,
    color: Colors.accentLight,
    marginTop: 2,
  },
  hint: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 20,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  resultItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  resultRef: {
    backgroundColor: Colors.surfaceBlue,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  resultRefText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryLight,
    letterSpacing: 0.4,
  },
  resultText: {
    fontFamily: 'serif',
    fontSize: 15,
    lineHeight: 24,
    color: Colors.text,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  emptyHint: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },
  searchPrompt: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 40,
    transform: [{ translateY: 40 }],
  },
  searchPromptEmoji: {
    fontSize: 36,
    color: Colors.accent,
    marginBottom: 16,
  },
  searchPromptText: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  searchPromptSub: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});