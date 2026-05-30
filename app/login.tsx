// app/login.tsx
// ParlonsLocal — Écran de connexion (email + mot de passe)
// J-Crafters Studio — 2026

import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../src/services/firebase';
import { ActivityIndicator, Alert, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { router } from 'expo-router';
import { useState, useMemo } from 'react';
import { COLORS, HEIGHTS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { migrateData } from '../scripts/migrate-dictionary';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);

  const isEmailValid = useMemo(() => {
    return email.includes('@') && email.includes('.');
  }, [email]);

  const isFormInvalid = !email.trim() || !password.trim();

  const handleLogin = async () => {
    if (isFormInvalid) return;

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // La redirection et le chargement du profil seront gérés par le UserContext
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error(error);
      let message = "Identifiants incorrects.";
      if (error.code === 'auth/user-not-found') message = "Aucun compte trouvé avec cet email.";
      if (error.code === 'auth/wrong-password') message = "Mot de passe incorrect.";
      if (error.code === 'auth/invalid-email') message = "Email invalide.";
      
      Alert.alert("Erreur de connexion", message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMigrate = async () => {
    setIsMigrating(true);
    try {
      await migrateData();
      Alert.alert("Succès", "Toutes les leçons et mots ont été importés dans ton Firestore !");
    } catch (e) {
      Alert.alert("Erreur", "La migration a échoué. Vérifie tes clés Firebase.");
    } finally {
      setIsMigrating(false);
    }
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
          disabled={isFormInvalid || isLoading}
          style={[styles.primaryButton, (isFormInvalid || isLoading) ? styles.primaryButtonDisabled : null]}>
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.primaryButtonText}>Se connecter</Text>
          )}
        </Pressable>

        {/* ── Séparateur ── */}
        <View style={styles.separatorContainer}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>ou</Text>
          <View style={styles.separatorLine} />
        </View>

        {/* ── Bouton Google ── */}
        <Pressable 
          style={styles.googleButton}
          onPress={() => Alert.alert("Bientôt disponible", "La connexion avec Google sera ajoutée dans une future mise à jour.")}
        >
          <Text style={styles.googleButtonText}>Continuer avec Google</Text>
        </Pressable>

        {/* ── Lien vers inscription ── */}
        <Pressable onPress={() => router.replace('/register')}>
          <Text style={styles.registerLink}>Pas encore de compte ? Créer un compte</Text>
        </Pressable>

        {/* ── Bouton Migration (Temporaire pour test) ── */}
        <Pressable 
          onPress={handleMigrate}
          disabled={isMigrating}
          style={styles.migrateButton}
        >
          {isMigrating ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={styles.migrateButtonText}>⚙️ Initialiser les données (Admin)</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  } as ViewStyle,
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
  } as ViewStyle,
  headerIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  } as ViewStyle,
  logoImage: {
    width: '80%',
    height: '80%',
  } as ImageStyle,
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  } as TextStyle,
  headerSubtitle: {
    ...FONTS.body,
    color: COLORS.white,
    opacity: 0.85,
    marginTop: SPACING.xs,
  } as TextStyle,
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  } as ViewStyle,
  inputGroup: {
    gap: SPACING.sm,
  } as ViewStyle,
  inputLabel: {
    ...FONTS.label,
    color: COLORS.text,
  } as TextStyle,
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
  } as ViewStyle,
  inputField: {
    flex: 1,
    color: COLORS.text,
  } as TextStyle,
  inputValid: {
    borderColor: COLORS.primary,
  } as ViewStyle,
  validIcon: {
    color: COLORS.success,
    fontSize: 18,
    marginLeft: SPACING.sm,
  } as TextStyle,
  eyeIcon: {
    fontSize: 18,
    marginLeft: SPACING.sm,
  } as TextStyle,
  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: -SPACING.xs,
  } as ViewStyle,
  forgotText: {
    ...FONTS.label,
    color: COLORS.primary,
    fontWeight: '600',
  } as TextStyle,
  primaryButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  } as ViewStyle,
  primaryButtonDisabled: {
    opacity: 0.5,
  } as ViewStyle,
  primaryButtonText: {
    ...FONTS.body,
    color: COLORS.white,
    fontWeight: '700',
  } as TextStyle,
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  } as ViewStyle,
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  } as ViewStyle,
  separatorText: {
    ...FONTS.label,
    color: COLORS.textMuted,
  } as TextStyle,
  googleButton: {
    height: HEIGHTS.button,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  googleButtonText: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
  } as TextStyle,
  registerLink: {
    ...FONTS.body,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  } as TextStyle,
  migrateButton: {
    marginTop: SPACING.xxl,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    alignItems: 'center',
  } as ViewStyle,
  migrateButtonText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
  } as TextStyle,
});
