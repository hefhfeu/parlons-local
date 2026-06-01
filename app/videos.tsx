// app/videos.tsx
// ParlonsLocal — Écran Vidéos · Design Épuré Dark Mode
// J-Crafters Studio — 2026

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ImageBackground,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  FlatList,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';

import { FONTS, RADIUS, SPACING } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { db } from '../src/services/firebase';

const { width: W } = Dimensions.get('window');

// ── Palette unique ────────────────────────────────────────────────
const P = {
  bg:       '#111111',   // fond principal
  surface:  '#1C1C1C',   // surface cartes
  surface2: '#252525',   // surface secondaire
  border:   '#2A2A2A',   // bordures subtiles
  accent:   '#C0622F',   // terracotta — couleur unique d'action
  accentLt: '#D4845A',   // terracotta clair (hover/active)
  text:     '#F0EDE8',   // texte principal (blanc chaud)
  textMid:  '#8C8880',   // texte secondaire
  textDim:  '#4A4845',   // texte désactivé
  white:    '#FFFFFF',
  black:    '#000000',
};

// ── Catégories (emoji seulement, pas de couleur propre) ───────────
const CAT: Record<string, { emoji: string; label: string }> = {
  Bases:       { emoji: '🌱', label: 'Les Bases' },
  Lecture:     { emoji: '📖', label: 'Lecture' },
  Pratique:    { emoji: '🗣️', label: 'Pratique' },
  Salutations: { emoji: '🤝', label: 'Salutations' },
  Chiffres:    { emoji: '🔢', label: 'Chiffres' },
  Vocabulaire: { emoji: '📚', label: 'Vocabulaire' },
  Culture:     { emoji: '🌍', label: 'Culture' },
};
const getCat = (c: string) => CAT[c] ?? { emoji: '🎥', label: c };

interface Video {
  id: string;
  title: string;
  description: string;
  videoId: string;
  category: string;
  duration: string;
}

// ── Carte Featured ────────────────────────────────────────────────
function FeaturedCard({
  video, isActive, onPress,
}: { video: Video; isActive: boolean; onPress: () => void }) {
  const cfg = getCat(video.category);
  const W_card = W - SPACING.md * 2;

  return (
    <View style={styles.featuredCard}>
      {isActive ? (
        <View style={{ borderRadius: RADIUS.xl, overflow: 'hidden', backgroundColor: P.black }}>
          <YoutubePlayer
            height={W_card * (9 / 16)}
            play videoId={video.videoId}
            initialPlayerParams={{ rel: false }}
          />
        </View>
      ) : (
        <Pressable onPress={onPress}>
          <ImageBackground
            source={{ uri: `https://img.youtube.com/vi/${video.videoId}/maxresdefault.jpg` }}
            style={[styles.featuredThumb, { width: W_card, height: W_card * (9 / 16) }]}
            imageStyle={{ borderRadius: RADIUS.xl }}
          >
            {/* Overlay dégradé sombre uniforme */}
            <LinearGradient
              colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.78)']}
              style={styles.thumbOverlay}
            >
              {/* Haut : badge catégorie + durée */}
              <View style={styles.thumbTopRow}>
                <View style={styles.catTag}>
                  <Text style={styles.catTagText}>{cfg.emoji}  {cfg.label}</Text>
                </View>
                <View style={styles.durationTag}>
                  <Ionicons name="time-outline" size={10} color={P.textMid} />
                  <Text style={styles.durationTagText}>{video.duration}</Text>
                </View>
              </View>

              {/* Bas : titre + bouton play */}
              <View style={styles.thumbBottom}>
                <Text style={styles.featuredTitle} numberOfLines={2}>{video.title}</Text>
                <View style={styles.playRow}>
                  {/* Bouton play : SEUL endroit avec l'accent */}
                  <View style={styles.playBtn}>
                    <Ionicons name="play" size={18} color={P.white} style={{ marginLeft: 3 }} />
                  </View>
                  <Text style={styles.playLabel}>Regarder</Text>
                </View>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Pressable>
      )}
    </View>
  );
}

// ── Carte Compacte ────────────────────────────────────────────────
const COMPACT_W = W * 0.60;

function CompactCard({
  video, isActive, onPress,
}: { video: Video; isActive: boolean; onPress: () => void }) {
  return (
    <View style={[styles.compactCard, { width: COMPACT_W }]}>
      {isActive ? (
        <View style={{ backgroundColor: P.black, borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg, overflow: 'hidden' }}>
          <YoutubePlayer
            height={COMPACT_W * (9 / 16)}
            play videoId={video.videoId}
            initialPlayerParams={{ rel: false }}
          />
        </View>
      ) : (
        <Pressable onPress={onPress}>
          <ImageBackground
            source={{ uri: `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg` }}
            style={{ width: '100%', height: COMPACT_W * (9 / 16) }}
            imageStyle={{ borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg }}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.72)']}
              style={styles.compactOverlay}
            >
              {/* Play button minimal */}
              <View style={styles.compactPlayBtn}>
                <Ionicons name="play" size={14} color={P.white} style={{ marginLeft: 2 }} />
              </View>
              <Text style={styles.compactDuration}>{video.duration}</Text>
            </LinearGradient>
          </ImageBackground>
        </Pressable>
      )}
      <View style={styles.compactInfo}>
        <Text style={styles.compactTitle} numberOfLines={2}>{video.title}</Text>
      </View>
    </View>
  );
}

// ── Section thématique ────────────────────────────────────────────
function CategorySection({
  category, videos, activeVideo, onVideoPress,
}: {
  category: string; videos: Video[];
  activeVideo: string | null; onVideoPress: (id: string) => void;
}) {
  const cfg = getCat(category);
  const [featured, ...rest] = videos;

  return (
    <View style={styles.section}>
      {/* En-tête sobre */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionEmoji}>{cfg.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>{cfg.label}</Text>
          <Text style={styles.sectionSub}>{videos.length} vidéo{videos.length > 1 ? 's' : ''}</Text>
        </View>
      </View>

      {/* Carte principale */}
      <View style={{ paddingHorizontal: SPACING.md, marginBottom: SPACING.sm }}>
        <FeaturedCard
          video={featured}
          isActive={activeVideo === featured.videoId}
          onPress={() => onVideoPress(featured.videoId)}
        />
      </View>

      {/* Cartes secondaires en scroll horizontal */}
      {rest.length > 0 && (
        <FlatList
          data={rest}
          keyExtractor={(v) => v.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.compactList}
          ItemSeparatorComponent={() => <View style={{ width: SPACING.sm }} />}
          renderItem={({ item }) => (
            <CompactCard
              video={item}
              isActive={activeVideo === item.videoId}
              onPress={() => onVideoPress(item.videoId)}
            />
          )}
        />
      )}

      {/* Ligne séparatrice */}
      <View style={styles.divider} />
    </View>
  );
}

// ── Écran principal ───────────────────────────────────────────────
export default function VideosScreen() {
  const { tokens, hearts } = useUser();
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [videos, setVideos]           = useState<Video[]>([]);
  const [loading, setLoading]         = useState(true);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getDocs(collection(db, 'videos'))
      .then((snap) => setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Video))))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const order = Object.keys(CAT);
    return [...new Set(videos.map((v) => v.category))].sort(
      (a, b) => order.indexOf(a) - order.indexOf(b)
    );
  }, [videos]);

  const displayed = useMemo(
    () => (selectedCat ? [selectedCat] : categories),
    [selectedCat, categories]
  );

  // Shrink header on scroll
  const headerOpacity = scrollY.interpolate({ inputRange: [0, 60], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={{ flex: 1, backgroundColor: P.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={P.bg} />

      {/* ── HEADER ── */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={P.text} />
          </Pressable>
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statText}>❤️  {hearts}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statText}>🪙  {tokens}</Text>
            </View>
          </View>
        </View>

        <Animated.View style={{ opacity: headerOpacity }}>
          <Text style={styles.headerTitle}>Vidéos</Text>
          <Text style={styles.headerSub}>
            {loading ? 'Chargement…' : `${videos.length} leçons · Progressez à votre rythme`}
          </Text>
        </Animated.View>
      </SafeAreaView>

      {/* ── FILTRES CATÉGORIES ── */}
      {!loading && (
        <View style={styles.filterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {/* "Tout" */}
            <Pressable
              style={[styles.filterChip, !selectedCat && styles.filterChipOn]}
              onPress={() => setSelectedCat(null)}
            >
              <Text style={[styles.filterChipText, !selectedCat && styles.filterChipTextOn]}>
                Tout
              </Text>
            </Pressable>

            {categories.map((cat) => {
              const active = selectedCat === cat;
              return (
                <Pressable
                  key={cat}
                  style={[styles.filterChip, active && styles.filterChipOn]}
                  onPress={() => setSelectedCat(active ? null : cat)}
                >
                  <Text style={[styles.filterChipText, active && styles.filterChipTextOn]}>
                    {getCat(cat).emoji} {getCat(cat).label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* ── CONTENU ── */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={P.accent} />
          <Text style={styles.loadingText}>Chargement des vidéos…</Text>
        </View>
      ) : (
        <Animated.ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          {displayed.map((cat) => {
            const vids = videos.filter((v) => v.category === cat);
            if (!vids.length) return null;
            return (
              <CategorySection
                key={cat}
                category={cat}
                videos={vids}
                activeVideo={activeVideo}
                onVideoPress={(vid) => setActiveVideo((p) => (p === vid ? null : vid))}
              />
            );
          })}
          <View style={{ height: 60 }} />
        </Animated.ScrollView>
      )}
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Header
  header: {
    backgroundColor: P.bg,
    paddingHorizontal: SPACING.md,
    paddingTop: 8,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
  } as ViewStyle,
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  } as ViewStyle,
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: P.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: P.border,
  } as ViewStyle,
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  } as ViewStyle,
  statPill: {
    backgroundColor: P.surface,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: P.border,
  } as ViewStyle,
  statText: {
    color: P.text,
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  headerTitle: {
    color: P.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  } as TextStyle,
  headerSub: {
    color: P.textMid,
    fontSize: 13,
    marginTop: 2,
  } as TextStyle,

  // Filtres
  filterBar: {
    backgroundColor: P.bg,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
  } as ViewStyle,
  filterRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.xs,
  } as ViewStyle,
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
  } as ViewStyle,
  filterChipOn: {
    backgroundColor: P.accent,
    borderColor: P.accent,
  } as ViewStyle,
  filterChipText: {
    color: P.textMid,
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  filterChipTextOn: {
    color: P.white,
  } as TextStyle,

  // Chargement
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    backgroundColor: P.bg,
  } as ViewStyle,
  loadingText: {
    color: P.textMid,
    fontSize: 14,
  } as TextStyle,

  // Scroll
  scrollContent: {
    paddingTop: SPACING.lg,
    backgroundColor: P.bg,
  } as ViewStyle,

  // Section
  section: {
    marginBottom: SPACING.xl,
  } as ViewStyle,
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  } as ViewStyle,
  sectionEmoji: {
    fontSize: 20,
  } as TextStyle,
  sectionTitle: {
    color: P.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  } as TextStyle,
  sectionSub: {
    color: P.textMid,
    fontSize: 11,
    marginTop: 1,
  } as TextStyle,
  divider: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.xl,
    height: 1,
    backgroundColor: P.border,
  } as ViewStyle,

  // Featured card
  featuredCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    shadowColor: P.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  } as ViewStyle,
  featuredThumb: {} as ViewStyle,
  thumbOverlay: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    justifyContent: 'space-between',
  } as ViewStyle,
  thumbTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  } as ViewStyle,
  catTag: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  } as ViewStyle,
  catTagText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  } as TextStyle,
  durationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  } as ViewStyle,
  durationTagText: {
    color: P.textMid,
    fontSize: 11,
    fontWeight: '600',
  } as TextStyle,
  thumbBottom: {
    gap: 10,
  } as ViewStyle,
  featuredTitle: {
    color: P.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.4,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  } as TextStyle,
  playRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  } as ViewStyle,
  playBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: P.accent,       // ← SEUL usage de l'accent
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: P.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  } as ViewStyle,
  playLabel: {
    color: P.text,
    fontSize: 14,
    fontWeight: '700',
  } as TextStyle,

  // Carte compacte
  compactList: {
    paddingHorizontal: SPACING.md,
  } as ViewStyle,
  compactCard: {
    backgroundColor: P.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: P.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  } as ViewStyle,
  compactOverlay: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: SPACING.sm,
  } as ViewStyle,
  compactPlayBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: P.accent,       // ← SEUL usage de l'accent ici aussi
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: P.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  } as ViewStyle,
  compactDuration: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10,
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  } as TextStyle,
  compactInfo: {
    padding: SPACING.sm,
  } as ViewStyle,
  compactTitle: {
    color: P.text,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  } as TextStyle,
});
