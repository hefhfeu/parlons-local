// app/leaderboard.tsx
// ParlonsLocal — Classement mondial des utilisateurs
// J-Crafters Studio — 2026

import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../src/services/firebase';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { useUser } from '../contexts/UserContext';

interface LeaderboardUser {
  id: string;
  pseudo: string;
  tokens: number;
  avatarColor: string;
  level: string;
}

export default function LeaderboardScreen() {
  const { currentUser } = useUser();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, orderBy('tokens', 'desc'), limit(50));
        const querySnapshot = await getDocs(q);
        
        const leaderboardData: LeaderboardUser[] = [];
        querySnapshot.forEach((doc) => {
          leaderboardData.push({ id: doc.id, ...doc.data() } as LeaderboardUser);
        });
        
        setUsers(leaderboardData);
      } catch (error) {
        console.error("Erreur de chargement du classement:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const renderRankIcon = (index: number) => {
    if (index === 0) return <Text style={styles.medalIcon}>🥇</Text>;
    if (index === 1) return <Text style={styles.medalIcon}>🥈</Text>;
    if (index === 2) return <Text style={styles.medalIcon}>🥉</Text>;
    return <Text style={styles.rankText}>{index + 1}</Text>;
  };

  const renderUserItem = ({ item, index }: { item: LeaderboardUser; index: number }) => {
    const isMe = item.id === currentUser?.uid;

    return (
      <View style={[styles.userItem, isMe && styles.meItem]}>
        <View style={styles.rankContainer}>
          {renderRankIcon(index)}
        </View>
        
        <View style={[styles.avatarCircle, { backgroundColor: item.avatarColor || COLORS.primary }]}>
          <Text style={styles.avatarInitial}>{item.pseudo.charAt(0).toUpperCase()}</Text>
        </View>
        
        <View style={styles.userInfo}>
          <Text style={[styles.userName, isMe && styles.meText]}>{item.pseudo}</Text>
          <Text style={styles.userLevel}>{item.level || 'Débutant'}</Text>
        </View>
        
        <View style={styles.tokensContainer}>
          <Text style={styles.tokenValue}>{item.tokens}</Text>
          <Text style={styles.tokenLabel}>🪙</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Classement 🏆</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loaderText}>Chargement du classement...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderUserItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.heroSection}>
              <Text style={styles.heroEmoji}>🔥</Text>
              <Text style={styles.heroTitle}>Les Maîtres de la Langue</Text>
              <Text style={styles.heroSubtitle}>Top 50 des apprenants les plus actifs</Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucun utilisateur trouvé.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: 50,
    paddingBottom: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  loaderText: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    ...SHADOWS.card,
  },
  heroEmoji: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  heroTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
  },
  heroSubtitle: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.card,
  },
  meItem: {
    backgroundColor: 'rgba(192, 98, 47, 0.08)',
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  rankContainer: {
    width: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    ...FONTS.body,
    fontWeight: 'bold',
    color: COLORS.textMuted,
  },
  medalIcon: {
    fontSize: 22,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.sm,
  },
  avatarInitial: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 18,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    ...FONTS.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  meText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  userLevel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
  tokensContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tokenValue: {
    ...FONTS.body,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  tokenLabel: {
    fontSize: 14,
  },
  emptyContainer: {
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  emptyText: {
    ...FONTS.body,
    color: COLORS.textMuted,
  },
});
