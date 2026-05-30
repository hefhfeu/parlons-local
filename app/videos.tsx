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
  ViewStyle,
  TextStyle,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../src/services/firebase';
import { ActivityIndicator } from 'react-native';

interface Video {
  id: string;
  title: string;
  description: string;
  videoId: string;
  category: string;
  duration: string;
}

export default function VideosScreen() {
  const { tokens, hearts } = useUser();
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchVideos = async () => {
      try {
        const videosRef = collection(db, 'videos');
        const querySnap = await getDocs(videosRef);
        const videosData = querySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
        setVideos(videosData);
      } catch (error) {
        console.error("Erreur de chargement des vidéos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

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

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          videos.map((video) => (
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
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  backButton: {
    padding: SPACING.xs,
  } as ViewStyle,
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  } as TextStyle,
  tokensChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  } as ViewStyle,
  tokensText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: 'bold',
  } as TextStyle,
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  } as ViewStyle,
  introSection: {
    marginBottom: SPACING.lg,
  } as ViewStyle,
  introText: {
    ...FONTS.body,
    color: COLORS.text,
    textAlign: 'center',
  } as TextStyle,
  videoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  } as ViewStyle,
  videoPlayerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.black,
  } as ViewStyle,
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.dark,
    overflow: 'hidden',
  } as ViewStyle,
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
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
  } as ViewStyle,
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
  } as TextStyle,
  videoInfo: {
    padding: SPACING.md,
  } as ViewStyle,
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(192, 98, 47, 0.12)', // Terracotta très clair
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  } as ViewStyle,
  categoryText: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  } as TextStyle,
  videoTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  } as TextStyle,
  videoDescription: {
    ...FONTS.body,
    color: COLORS.textMuted,
  } as TextStyle,
});
