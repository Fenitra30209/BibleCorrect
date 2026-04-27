import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites, FavoriteVerse } from '../../hooks/usefavorites';
import Colors from '../../constants/Colors';

const STATUSBAR_HEIGHT =
  Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, removeFavorite, loading } = useFavorites();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = (item: FavoriteVerse) => {
    Alert.alert(
      'Retirer des favoris',
      `Retirer ${item.bookName} ${item.chapterNum}:${item.verseNum} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Retirer',
          style: 'destructive',
          onPress: () => removeFavorite(item.id),
        },
      ]
    );
  };

  const handleNavigate = (item: FavoriteVerse) => {
    router.push({
      pathname: '/(tabs)/bible/[bookId]/[chapterNum]',
      params: {
        bookId: String(item.bookId),
        chapterNum: String(item.chapterNum),
      },
    });
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const renderItem = ({ item, index }: { item: FavoriteVerse; index: number }) => {
    const isExpanded = expandedId === item.id;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        style={[styles.card, isExpanded && styles.cardExpanded]}
      >
        {/* Accent latéral */}
        <View style={styles.cardAccent} />

        {/* Header de la carte */}
        <View style={styles.cardHeader}>
          <View style={styles.refBadge}>
            <Text style={styles.refText}>
              {item.bookName} {item.chapterNum}:{item.verseNum}
            </Text>
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => handleNavigate(item)}
              style={styles.iconBtn}
            >
              <Ionicons name="open-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => handleDelete(item)}
              style={styles.iconBtn}
            >
              <Ionicons name="trash-outline" size={18} color="#e53935" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Texte du verset */}
        <Text
          style={styles.verseText}
          numberOfLines={isExpanded ? undefined : 3}
        >
          {item.text}
        </Text>

        {/* Pied de carte */}
        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>Ajouté le {formatDate(item.addedAt)}</Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={Colors.primary + '80'}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* ── EN-TÊTE ── */}
      <View style={styles.header}>
        <View style={styles.heroDecorTL} />
        <View style={styles.heroDecorBR} />

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chevron-back" size={26} color={Colors.accentLight} />
        </TouchableOpacity>

        <View style={styles.titleBlock}>
          <Ionicons name="bookmark" size={22} color={Colors.accentLight} style={{ marginBottom: 2 }} />
          <Text style={styles.headerTitle}>Mes Favoris</Text>
        </View>

        {/* Badge compteur */}
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{favorites.length}</Text>
        </View>
      </View>

      {/* ── CONTENU ── */}
      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chargement…</Text>
        </View>
      ) : favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="bookmark-outline" size={56} color={Colors.primary + '40'} />
          </View>
          <Text style={styles.emptyTitle}>Aucun favori</Text>
          <Text style={styles.emptySubtitle}>
            Appuyez sur un verset puis ✦ pour le sauvegarder ici
          </Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={() => router.back()}>
            <Text style={styles.exploreBtnText}>Explorer la Bible</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },

  /* EN-TÊTE */
  header: {
    backgroundColor: Colors.primary,
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroDecorTL: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primaryLight ?? '#fff',
    opacity: 0.15,
    left: -30,
    top: -30,
  },
  heroDecorBR: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryLight ?? '#fff',
    opacity: 0.12,
    right: -40,
    bottom: -60,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  titleBlock: { flex: 1, alignItems: 'center', gap: 2 },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: 0.4,
  },
  countBadge: {
    minWidth: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  countText: { fontSize: 15, fontWeight: '800', color: Colors.white },

  /* LISTE */
  list: { padding: 16, paddingBottom: 32 },

  /* CARTE */
  card: {
    backgroundColor: Colors.white ?? '#fff',
    borderRadius: 14,
    padding: 14,
    paddingLeft: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardExpanded: {
    shadowOpacity: 0.12,
    elevation: 6,
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  refBadge: {
    backgroundColor: Colors.primary + '12',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  refText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.3,
  },
  cardActions: { flexDirection: 'row', gap: 4 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.background ?? '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseText: {
    fontSize: 15,
    lineHeight: 24,
    color: Colors.text,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 11,
    color: Colors.text,
    opacity: 0.4,
  },

  /* VIDE */
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary + '08',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  exploreBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});