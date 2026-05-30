import React, { useMemo, useState } from 'react';
import {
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

import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../src/services/firebase';
import { ActivityIndicator, Alert, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, HEIGHTS } from '../constants/theme';
import { useUser } from '../contexts/UserContext';

const AVATAR_COLORS = [
  COLORS.primary,
  COLORS.success,
  COLORS.secondary,
  '#F4A460',
  COLORS.textMuted,
];

export default function RegisterScreen() {
  const { updateProfile } = useUser();
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const isEmailValid = useMemo(() => {
    return email.includes('@') && email.includes('.');
  }, [email]);

  const isFormInvalid = !pseudo.trim() || !email.trim() || password.length < 6;

  const handleCreateAccount = async () => {
    if (isFormInvalid) return;
    
    setIsLoading(true);
    try {
      // 1. Création de l'utilisateur dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Initialisation des données dans Firestore
      const userProfile = {
        pseudo: pseudo.trim(),
        email: email.trim(),
        avatarColor: AVATAR_COLORS[selectedAvatar],
        level: 'Débutant' as 'Débutant',
        tokens: 100, // Bonus de bienvenue
        hearts: 5,
        mistakesCount: 0,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);

      // 3. Mise à jour du state local
      updateProfile(userProfile);

      router.replace('/(tabs)');
    } catch (error: any) {
      console.error(error);
      let message = "Une erreur est survenue lors de l'inscription.";
      if (error.code === 'auth/email-already-in-use') message = "Cet email est déjà utilisé.";
      if (error.code === 'auth/invalid-email') message = "Email invalide.";
      if (error.code === 'auth/weak-password') message = "Le mot de passe est trop court.";
      
      Alert.alert("Erreur", message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerIconCircle}>
          <Image 
            source={require('../assets/images/logo-p1.jpeg')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.headerTitle}>Créer mon compte</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Pseudo</Text>
          <TextInput
            value={pseudo}
            onChangeText={setPseudo}
            placeholder="Kofi Traoré"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
        </View>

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
              <Text style={styles.eyeIcon}>👁</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Choisis ton avatar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarRow}>
            {AVATAR_COLORS.map((avatarColor, index) => (
              <Pressable
                key={avatarColor}
                onPress={() => setSelectedAvatar(index)}
                style={[
                  styles.avatarCircle,
                  { backgroundColor: avatarColor },
                  selectedAvatar === index ? styles.avatarSelected : null,
                ]}
              />
            ))}
          </ScrollView>
        </View>

        <Pressable
          onPress={handleCreateAccount}
          disabled={isFormInvalid || isLoading}
          style={[styles.primaryButton, (isFormInvalid || isLoading) ? styles.primaryButtonDisabled : null]}>
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.primaryButtonText}>Créer mon compte</Text>
          )}
        </Pressable>

        <View style={styles.separatorContainer}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>ou</Text>
          <View style={styles.separatorLine} />
        </View>

        <Pressable 
          style={styles.googleButton}
          onPress={() => Alert.alert("Bientôt disponible", "La connexion avec Google sera ajoutée dans une future mise à jour.")}
        >
          <Text style={styles.googleButtonText}>Continuer avec Google</Text>
        </Pressable>

        <Pressable onPress={() => router.replace('/login')}>
          <Text style={styles.loginLink}>Déjà inscrit ? Se connecter</Text>
        </Pressable>

        <Text style={styles.cguText}>
          {"En continuant, tu acceptes nos Conditions Générales d'Utilisation."}
        </Text>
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
  input: {
    height: HEIGHTS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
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
  avatarRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  } as ViewStyle,
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
  } as ViewStyle,
  avatarSelected: {
    borderWidth: 2.5,
    borderColor: COLORS.primary,
  } as ViewStyle,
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
  loginLink: {
    ...FONTS.body,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  } as TextStyle,
  cguText: {
    ...FONTS.caption,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SPACING.sm,
  } as TextStyle,
});
