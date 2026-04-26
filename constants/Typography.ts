import { StyleSheet } from 'react-native';
import Colors from './Colors';

export const Typography = StyleSheet.create({
  // Display
  displayLarge: {
    fontFamily: 'serif',
    fontSize: 36,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontFamily: 'serif',
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: -0.3,
  },
  // Headings
  h1: {
    fontFamily: 'serif',
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
  },
  h2: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: Colors.primary,
  },
  h3: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primaryLight,
  },
  // Body
  bodyLarge: {
    fontSize: 18,
    lineHeight: 30,
    color: Colors.text,
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 26,
    color: Colors.text,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  // Special
  verseText: {
    fontFamily: 'serif',
    fontSize: 18,
    lineHeight: 32,
    color: Colors.text,
    letterSpacing: 0.2,
  },
  verseNumber: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 0.5,
  },
  caption: {
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 0.4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryLight,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});

export default Typography;