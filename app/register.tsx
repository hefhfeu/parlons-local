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

import { COLORS, FONTS, HEIGHTS, RADIUS, SPACING } from '../constants/theme';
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

  const isEmailValid = useMemo(() => {
    return email.includes('@') && email.includes('.');
  }, [email]);

  const isFormInvalid = !pseudo.trim() || !email.trim() || !password.trim();

  const handleCreateAccount = () => {
    if (isFormInvalid) return;
    // Sauvegarder le profil dans le state global
    updateProfile({
      pseudo: pseudo.trim(),
      email: email.trim(),
      avatarColor: AVATAR_COLORS[selectedAvatar],
    });
    router.replace('/(tabs)');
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
          disabled={isFormInvalid}
          style={[styles.primaryButton, isFormInvalid ? styles.primaryButtonDisabled : null]}>
          <Text style={styles.primaryButtonText}>Créer mon compte</Text>
        </Pressable>

        <View style={styles.separatorContainer}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>ou</Text>
          <View style={styles.separatorLine} />
        </View>

        <Pressable style={styles.googleButton}>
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
  },
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: SPACING.lg,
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
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  inputGroup: {
    gap: SPACING.sm,
  },
  inputLabel: {
    ...FONTS.label,
    color: COLORS.text,
  },
  input: {
    height: HEIGHTS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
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
  avatarRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarSelected: {
    borderWidth: 2.5,
    borderColor: COLORS.primary,
  },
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
  loginLink: {
    ...FONTS.body,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  cguText: {
    ...FONTS.caption,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});
