import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Animated, {
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import Colors from '../../constants/Colors';

const STATUSBAR_HEIGHT =
  Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <Animated.View entering={FadeInDown.duration(500)} style={styles.hero}>
        <View style={styles.heroDecor} />

        <View style={styles.headerRow}>
          <Text style={styles.appName}>✦ Ma Bible</Text>
          <Ionicons
            name="settings-outline"
            size={22}
            color={Colors.white}
          />
        </View>

        <Text style={styles.title}>{t('common.settings')}</Text>
        <Text style={styles.subtitle}>
          Personnalisez votre expérience
        </Text>
      </Animated.View>

      <View style={styles.body}>
        {/* Langues */}
        <Text style={styles.sectionTitle}>
          {t('common.language')}
        </Text>

        <Animated.View
          entering={FadeInDown.delay(200).duration(500)}
          style={styles.card}
        >
          {LANGUAGES.map((lang, index) => {
            const isActive = i18n.language === lang.code;

            return (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.langRow,
                  index > 0 && styles.langRowBorder,
                  isActive && styles.langRowActive,
                ]}
                onPress={() => i18n.changeLanguage(lang.code)}
                activeOpacity={0.85}
              >
                <Text style={styles.flag}>{lang.flag}</Text>

                <Text
                  style={[
                    styles.langLabel,
                    isActive && styles.langLabelActive,
                  ]}
                >
                  {lang.label}
                </Text>

                {isActive && (
                  <Animated.View
                    entering={ZoomIn.duration(300)}
                    style={styles.checkBadge}
                  >
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={Colors.white}
                    />
                  </Animated.View>
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* Apparence */}
        <Text style={styles.sectionTitle}>Apparence</Text>

        <Animated.View
          entering={FadeInDown.delay(350).duration(500)}
          style={styles.card}
        >
          <View style={styles.langRow}>
            <Ionicons
              name="moon-outline"
              size={22}
              color={Colors.text}
            />

            <Text style={styles.langLabel}>Mode sombre</Text>

            <Switch value={false} />
          </View>
        </Animated.View>

        {/* Versions Bible */}
        <Text style={styles.sectionTitle}>Versions</Text>

        <Animated.View
          entering={FadeInDown.delay(500).duration(500)}
          style={styles.card}
        >
          <View style={styles.langRow}>
            <Text style={styles.flag}>📖</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.langLabel}>
                King James Version
              </Text>
              <Text style={styles.versionSub}>
                English — disponible
              </Text>
            </View>
          </View>

          <View style={[styles.langRow, styles.langRowBorder]}>
            <Text style={styles.flag}>📖</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.langLabel}>
                Bible en Français
              </Text>
              <Text style={styles.versionSub}>
                Français — disponible
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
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
    paddingBottom: 26,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: 'hidden',
  },
  heroDecor: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: Colors.primaryLight,
    opacity: 0.25,
    right: -70,
    top: -70,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appName: {
    color: Colors.gold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.white,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.white,
    opacity: 0.85,
    marginTop: 4,
  },
  body: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 22,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 2,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  langRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  langRowActive: {
    backgroundColor: Colors.primary + '10',
  },
  flag: {
    fontSize: 22,
  },
  langLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  langLabelActive: {
    color: Colors.primary,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
});