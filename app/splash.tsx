import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { COLORS, FONTS, GRADIENTS, SHADOWS, SPACING } from '../constants/theme';

async function isUserConnected(): Promise<boolean> {
  // Placeholder auth check until Firebase Auth is wired.
  return false;
}

export default function SplashScreen() {
  const progress = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animation en parallèle pour le logo et la barre de progression
    Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: false,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    const timeout = setTimeout(async () => {
      const connected = await isUserConnected();
      if (connected) {
        router.replace('/(tabs)');
      } else {
        router.replace('/onboarding');
      }
    }, 2800);

    return () => clearTimeout(timeout);
  }, []);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient colors={GRADIENTS.splash} style={styles.container}>
      <View style={styles.overlayPattern}>
        <Svg width="100%" height="100%" viewBox="0 0 360 800">
          <Path d="M40 100 L100 40 L160 100 L100 160 Z" fill={COLORS.white} opacity={0.07} />
          <Path d="M220 220 L280 160 L340 220 L280 280 Z" fill={COLORS.white} opacity={0.07} />
          <Path d="M80 520 L140 460 L200 520 L140 580 Z" fill={COLORS.white} opacity={0.07} />
        </Svg>
      </View>

      <View style={styles.content}>
        <Animated.View style={[
          styles.logoCircle, 
          { transform: [{ scale: logoScale }], opacity: logoOpacity }
        ]}>
          <Image 
            source={require('../assets/images/logo-p1.jpeg')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Text style={styles.title}>ParlonsLocal</Text>
        <Text style={styles.tagline}>Apprends, Partage, Vis la culture Malinké</Text>
      </View>

      <View style={styles.loaderTrack}>
        <Animated.View style={[styles.loaderFill, { width: barWidth }]} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  overlayPattern: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  logoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  logoImage: {
    width: '80%',
    height: '80%',
  },
  title: {
    ...FONTS.appTitle,
    color: COLORS.white,
    textAlign: 'center',
  },
  tagline: {
    ...FONTS.body,
    color: COLORS.white,
    textAlign: 'center',
    maxWidth: 280,
  },
  loaderTrack: {
    width: 100,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  loaderFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.white,
  },
});
