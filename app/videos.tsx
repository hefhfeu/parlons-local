// app/videos.tsx
// ParlonsLocal — Écran Vidéos
// J-Crafters Studio — 2026

import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ImageBackground,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { useUser } from '../contexts/UserContext';

// Données de test pour les vidéos YouTube
const MOCK_VIDEOS = [
  {
    id: '1',
    title: 'Apprendre les Salutations en Dioula',
    description: 'Une introduction simple aux salutations de base pour bien commencer la journée.',
    videoId: 'RTv1X1A-MDU', // Vraie vidéo Dioula trouvée sur YouTube
    category: 'Leçon',
    duration: '3:45',
  },
  {
    id: '2',
    title: 'La Culture et les Traditions Malinkés',
    description: 'Découvrez la richesse de la culture Malinké à travers son histoire et ses traditions.',
    videoId: 'DtbbhJOUbXY', // Vraie vidéo Dioula
    category: 'Culture',
    duration: '12:20',
  },
  {
    id: '3',
    title: 'Vocabulaire essentiel du quotidien',
    description: 'Apprenez les mots les plus utilisés pour vous débrouiller en Dioula.',
    videoId: 'PSgT4pjpaRQ', // Vraie vidéo Dioula
    category: 'Leçon',
    duration: '2:15',
  },
];

export default function VideosScreen() {
  const { tokens, hearts } = useUser();
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Vidéos 🎥</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>❤️ {hearts}</Text>
          </View>
          <View style={styles.tokensChip}>
            <Text style={styles.tokensText}>🪙 {tokens}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.introSection}>
          <Text style={styles.introText}>
            Découvrez notre sélection de vidéos pour enrichir votre apprentissage de la langue et de la culture.
          </Text>
        </View>

        {MOCK_VIDEOS.map((video) => (
          <View key={video.id} style={styles.videoCard}>
            {activeVideo === video.videoId ? (
              <View style={styles.videoPlayerContainer}>
                <YoutubePlayer
                  height={220}
                  play={true}
                  videoId={video.videoId}
                  initialPlayerParams={{
                    rel: false,
                    preventFullScreen: false,
                  }}
                />
              </View>
            ) : (
              <Pressable
                style={styles.thumbnailContainer}
                onPress={() => setActiveVideo(video.videoId)}
              >
                <ImageBackground 
                  source={{ uri: `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg` }}
                  style={styles.thumbnailPlaceholder}
                >
                  <View style={styles.playButtonOverlay}>
                    <Ionicons name="play" size={36} color={COLORS.primary} style={{ marginLeft: 4 }} />
                  </View>
                  <Text style={styles.durationBadge}>{video.duration}</Text>
                </ImageBackground>
              </Pressable>
            )}

            <View style={styles.videoInfo}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{video.category}</Text>
              </View>
              <Text style={styles.videoTitle}>{video.title}</Text>
              <Text style={styles.videoDescription}>{video.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.primary,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  tokensChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tokensText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  introSection: {
    marginBottom: SPACING.lg,
  },
  introText: {
    ...FONTS.body,
    color: COLORS.text,
    textAlign: 'center',
  },
  videoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  videoPlayerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.black,
  },
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.dark,
    overflow: 'hidden',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonOverlay: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  durationBadge: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: COLORS.white,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    ...FONTS.caption,
    fontWeight: 'bold',
  },
  videoInfo: {
    padding: SPACING.md,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(192, 98, 47, 0.12)', // Terracotta très clair
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  categoryText: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  videoTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  videoDescription: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
});
