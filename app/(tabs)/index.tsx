import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { VerseOfDayCard } from '../../components';
import { useBible } from '../../hooks/useBible';
import { getBooks } from '../../constants/BibleData';
import Colors from '../../constants/Colors';

const STATUSBAR_HEIGHT =
  Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

const QUICK_ACCESS = [
  { id: 1,  icon: 'earth',               library: 'ion' },
  { id: 19, icon: 'musical-notes',        library: 'ion' },
  { id: 20, icon: 'bulb',                 library: 'ion' },
  { id: 43, icon: 'cross-outline',        library: 'ion' },
  { id: 40, icon: 'script-text-outline',  library: 'material' },
  { id: 66, icon: 'star-outline',         library: 'ion' },
];

function AnimatedCard({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: any;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      onPress={onPress}
    >
      <Animated.View style={[style, animatedStyle]}>
        {children}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { getVerseOfDay, loadData, history, clearHistory } = useBible();

  const [verseOfDay, setVerseOfDay] = useState(() => getVerseOfDay());

  useEffect(() => {
    setVerseOfDay(getVerseOfDay());
  }, [i18n.language]);

  const books = useMemo(
    () => getBooks(i18n.language),
    [i18n.language]
  );

  const today = new Date();
  const locale = i18n.language === 'fr' ? 'fr-FR' : 'en-GB';
  const dateStr = today.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  useEffect(() => {
    loadData();
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Hero */}
      <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
        <View style={styles.heroDecor} />

        {/* Ligne logo à droite */}
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.greeting}>{t('home.greeting')}</Text>
            <Text style={styles.date}>{dateStr}</Text>
          </View>

          {/* Icône Ma Bible à droite */}
          <View style={styles.logoMark}>
            <View style={styles.logoIcon}>
              <Ionicons name="book-outline" size={18} color={Colors.gold} />
            </View>
            <Text style={styles.appName}>Ma Bible</Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Verset du jour */}
        <Animated.View entering={FadeInDown.delay(150)}>
          <VerseOfDayCard
            bookId={verseOfDay.bookId}
            chapter={verseOfDay.chapter}
            verse={verseOfDay.verse}
            text={verseOfDay.text}
            onPress={() =>
              router.push(`/chapter/${verseOfDay.bookId}/${verseOfDay.chapter}`)
            }
          />
        </Animated.View>

        {/* Accès rapide */}
        <Animated.View entering={FadeInDown.delay(250)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.quickAccess')}</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}
          >
            {QUICK_ACCESS.map((item, index) => {
              const book = books.find((b) => b.id === item.id);
              return (
                <Animated.View key={item.id} entering={FadeInRight.delay(index * 80)}>
                  <AnimatedCard
                    style={styles.quickCard}
                    onPress={() => router.push(`/chapters/${item.id}`)}
                  >
                    {item.library === 'ion' ? (
                      <Ionicons
                        name={item.icon as any}
                        size={26}
                        color={Colors.primary}
                        style={styles.quickIcon}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name={item.icon as any}
                        size={26}
                        color={Colors.primary}
                        style={styles.quickIcon}
                      />
                    )}
                    <Text style={styles.quickLabel}>{book?.name ?? ''}</Text>
                  </AnimatedCard>
                </Animated.View>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Testaments */}
        <Animated.View entering={FadeInDown.delay(350)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.testaments')}</Text>

          <View style={styles.testamentRow}>
            <AnimatedCard
              style={[styles.testamentCard, { backgroundColor: Colors.primaryLight }]}
              onPress={() => router.push('/bible?testament=old')}
            >
              <MaterialCommunityIcons
                name="script-text-outline"
                size={30}
                color={Colors.white}
                style={styles.testamentIcon}
              />
              <Text style={styles.testamentTitle}>{t('home.oldTestament')}</Text>
            </AnimatedCard>

            <AnimatedCard
              style={[styles.testamentCard, { backgroundColor: Colors.accent }]}
              onPress={() => router.push('/bible?testament=new')}
            >
              <Ionicons
                name="cross-outline"
                size={30}
                color={Colors.white}
                style={styles.testamentIcon}
              />
              <Text style={styles.testamentTitle}>{t('home.newTestament')}</Text>
            </AnimatedCard>
          </View>
        </Animated.View>

        {/* Historique */}
        {history.length > 0 && (
          <Animated.View entering={FadeInDown.delay(450)} style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>{t('home.recentlyRead')}</Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearBtn}>Effacer</Text>
              </TouchableOpacity>
            </View>

            {history.slice(0, 3).map((pos, i) => {
              const book = books.find((b) => b.id === Number(pos.book));
              return (
                <AnimatedCard
                  key={`${pos.book}-${pos.chapter}-${i}`}
                  style={styles.historyItem}
                  onPress={() =>
                    router.push(`/chapter/${pos.book}/${pos.chapter}`)
                  }
                >
                  <View style={styles.historyDot} />
                  <Text style={styles.historyText}>
                    {book?.name ?? `${t('home.chapter')} ${pos.book}`}
                    {' — '}{t('home.chapter')} {pos.chapter}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={Colors.accentLight}
                  />
                </AnimatedCard>
              );
            })}
          </Animated.View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  hero: {
    backgroundColor: Colors.primary,
    paddingTop: STATUSBAR_HEIGHT + 10,
    paddingBottom: 24,
    paddingHorizontal: 22,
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
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoMark: {
    alignItems: 'center',
    gap: 4,
  },
  logoIcon: {
    width: 38,
    height: 38,
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.4)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    color: Colors.gold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  greeting: {
    fontSize: 30,
    fontWeight: '700',
    color: Colors.white,
  },
  date: {
    color: Colors.accentLight,
    fontSize: 13,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  scroll: { flex: 1 },
  section: { marginTop: 24 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  clearBtn: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '600',
  },
  quickRow: {
    paddingHorizontal: 12,
    gap: 10,
  },
  quickCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    width: 90,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickIcon: { marginBottom: 6 },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    textAlign: 'center',
  },
  testamentRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 12,
  },
  testamentCard: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  testamentIcon: { marginBottom: 8 },
  testamentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginBottom: 6,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    marginRight: 12,
  },
  historyText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
});