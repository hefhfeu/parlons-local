// app/login.tsx
// ParlonsLocal — Écran de connexion (email + mot de passe)
// J-Crafters Studio — 2026

import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { COLORS, FONTS, HEIGHTS, RADIUS, SPACING } from '../constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const isEmailValid = useMemo(() => {
    return email.includes('@') && email.includes('.');
  }, [email]);

  const isFormInvalid = !email.trim() || !password.trim();

  const handleLogin = () => {
    if (isFormInvalid) return;
    // TODO: Firebase Auth — pour l'instant on redirige directement
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerIconCircle}>
          <Image 
            source={require('../assets/images/logo-p1.jpeg')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.headerTitle}>Bon retour !</Text>
        <Text style={styles.headerSubtitle}>Connecte-toi pour continuer</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Champ email ── */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={[styles.inputRow, isEmailValid && email.length > 0 ? styles.inputValid : null]}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="email@exemple.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.inputField}
            />
            {isEmailValid && email.length > 0 ? <Text style={styles.validIcon}>✓</Text> : null}
          </View>
        </View>

        {/* ── Champ mot de passe ── */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Mot de passe</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showPassword}
              style={styles.inputField}
            />
            <Pressable onPress={() => setShowPassword((prev) => !prev)}>
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁'}</Text>
            </Pressable>
          </View>
        </View>

        {/* ── Mot de passe oublié ── */}
        <Pressable
          style={styles.forgotContainer}
          onPress={() =>
            Alert.alert(
              '📧 Réinitialisation',
              'Un email de réinitialisation sera envoyé à ton adresse. Cette fonctionnalité sera bientôt disponible !',
              [{ text: 'OK' }]
            )
          }>
          <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
        </Pressable>

        {/* ── Bouton Se connecter ── */}
        <Pressable
          onPress={handleLogin}
          disabled={isFormInvalid}
          style={[styles.primaryButton, isFormInvalid ? styles.primaryButtonDisabled : null]}>
          <Text style={styles.primaryButtonText}>Se connecter</Text>
        </Pressable>

        {/* ── Séparateur ── */}
        <View style={styles.separatorContainer}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>ou</Text>
          <View style={styles.separatorLine} />
        </View>

        {/* ── Bouton Google ── */}
        <Pressable style={styles.googleButton}>
          <Text style={styles.googleButtonText}>Continuer avec Google</Text>
        </Pressable>

        {/* ── Lien vers inscription ── */}
        <Pressable onPress={() => router.replace('/register')}>
          <Text style={styles.registerLink}>Pas encore de compte ? Créer un compte</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  // ── Header ──
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
  },
  headerIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  logoImage: {
    width: '80%',
    height: '80%',
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  headerSubtitle: {
    ...FONTS.body,
    color: COLORS.white,
    opacity: 0.85,
    marginTop: SPACING.xs,
  },
  // ── Contenu ──
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  // ── Inputs ──
  inputGroup: {
    gap: SPACING.sm,
  },
  inputLabel: {
    ...FONTS.label,
    color: COLORS.text,
  },
  inputRow: {
    height: HEIGHTS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputField: {
    flex: 1,
    color: COLORS.text,
  },
  inputValid: {
    borderColor: COLORS.primary,
  },
  validIcon: {
    color: COLORS.success,
    fontSize: 18,
    marginLeft: SPACING.sm,
  },
  eyeIcon: {
    fontSize: 18,
    marginLeft: SPACING.sm,
  },
  // ── Mot de passe oublié ──
  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: -SPACING.xs,
  },
  forgotText: {
    ...FONTS.label,
    color: COLORS.primary,
    fontWeight: '600',
  },
  // ── Boutons ──
  primaryButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  },
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  separatorText: {
    ...FONTS.label,
    color: COLORS.textMuted,
  },
  googleButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButtonText: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  registerLink: {
    ...FONTS.body,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
