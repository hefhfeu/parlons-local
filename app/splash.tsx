import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';

import { COLORS, FONTS, GRADIENTS, SPACING } from '../constants/theme';

async function isUserConnected(): Promise<boolean> {
  // Placeholder auth check until Firebase Auth is wired.
  return false;
}

export default function SplashScreen() {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start();

    const timeout = setTimeout(async () => {
      const connected = await isUserConnected();
      if (connected) {
        router.replace('/(tabs)');
      } else {
        router.replace('/onboarding');
      }
    }, 2500);

    return () => clearTimeout(timeout);
  }, [progress]);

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
        <View style={styles.logoCircle}>
          <Svg width={70} height={70} viewBox="0 0 100 100">
            <Path d="M20 70 L50 20 L80 70 Z" fill={COLORS.white} />
            <Circle cx="50" cy="78" r="7" fill={COLORS.white} />
          </Svg>
        </View>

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
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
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
