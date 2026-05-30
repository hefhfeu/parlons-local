// app/settings.tsx
// ParlonsLocal — Écran des Paramètres
// J-Crafters Studio — 2026

import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { sendPasswordResetEmail, deleteUser } from 'firebase/auth';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../src/services/firebase';
import { useUser } from '../contexts/UserContext';
import { COLORS, FONTS, HEIGHTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { scheduleDailyReminder } from '../utils/notifications';

// ── Couleurs avatar ──
const AVATAR_COLORS = [
  COLORS.primary,
  COLORS.success,
  COLORS.secondary,
  '#F4A460',
  COLORS.textMuted,
];

// ── Options pré-définies ──
const DAILY_GOAL_OPTIONS = [5, 10, 15];
const QUIZ_COUNT_OPTIONS = [5, 10, 15];
const REMINDER_HOURS = [7, 8, 12, 18, 19, 20, 21];
const FONT_SIZE_OPTIONS = ['Petit', 'Moyen', 'Grand'] as const;
const DIFFICULTY_OPTIONS = [
  { label: 'Facile', value: 'easy', timer: 20 },
  { label: 'Normal', value: 'normal', timer: 15 },
  { label: 'Difficile', value: 'hard', timer: 8 },
];

// ── Composant Section Header ──
function SectionHeader({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionIcon}>{icon}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

// ── Composant SettingRow ──
function SettingRow({
  label,
  sublabel,
  right,
  onPress,
  danger,
}: {
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress && !right}
    >
      <View style={styles.settingRowLeft}>
        <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>
          {label}
        </Text>
        {sublabel && <Text style={styles.settingSublabel}>{sublabel}</Text>}
      </View>
      {right && <View style={styles.settingRowRight}>{right}</View>}
      {onPress && !right && (
        <Text style={[styles.settingChevron, danger && styles.settingLabelDanger]}>›</Text>
      )}
    </Pressable>
  );
}

// ── Composant Chip Selector ──
function ChipSelector<T extends string | number>({
  options,
  selected,
  onSelect,
  formatLabel,
}: {
  options: T[];
  selected: T;
  onSelect: (val: T) => void;
  formatLabel?: (val: T) => string;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => (
        <Pressable
          key={String(opt)}
          style={[styles.chip, selected === opt && styles.chipSelected]}
          onPress={() => onSelect(opt)}
        >
          <Text style={[styles.chipText, selected === opt && styles.chipTextSelected]}>
            {formatLabel ? formatLabel(opt) : String(opt)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function SettingsScreen() {
  const { profile, updateProfile, tokens, currentUser } = useUser();

  // ── State local des préférences ──
  const [pseudo, setPseudo] = useState(profile.pseudo);
  const [selectedAvatar, setSelectedAvatar] = useState(
    AVATAR_COLORS.indexOf(profile.avatarColor) >= 0
      ? AVATAR_COLORS.indexOf(profile.avatarColor)
      : 0
  );
  const [speechRate, setSpeechRate] = useState<'slow' | 'normal'>('normal');
  const [dailyGoal, setDailyGoal] = useState(10);
  const [showPhonetic, setShowPhonetic] = useState(true);
  const [quizDirection, setQuizDirection] = useState<'fr-dioula' | 'dioula-fr'>('fr-dioula');
  const [quizDifficulty, setQuizDifficulty] = useState('normal');
  const [quizCount, setQuizCount] = useState(5);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [reminderHour, setReminderHour] = useState(19);
  const [fontSize, setFontSize] = useState<'Petit' | 'Moyen' | 'Grand'>('Moyen');

  // ── Handlers ──
  const handleSavePseudo = () => {
    if (pseudo.trim().length < 2) {
      Alert.alert('Erreur', 'Le pseudo doit contenir au moins 2 caractères.');
      return;
    }
    updateProfile({ pseudo: pseudo.trim() });
    Alert.alert('✅ Sauvegardé', 'Ton pseudo a été mis à jour !');
  };

  const handleSaveAvatar = (index: number) => {
    setSelectedAvatar(index);
    updateProfile({ avatarColor: AVATAR_COLORS[index] });
  };

  const handleToggleNotifications = (val: boolean) => {
    setNotificationsEnabled(val);
    if (val) {
      scheduleDailyReminder(reminderHour, 0);
    }
  };

  const handleChangeReminderHour = (hour: number) => {
    setReminderHour(hour);
    if (notificationsEnabled) {
      scheduleDailyReminder(hour, 0);
    }
  };

  const handleResetPassword = () => {
    Alert.alert(
      '📧 Réinitialisation',
      `Un email sera envoyé à ${profile.email}. Confirmer ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Envoyer',
          onPress: async () => {
            try {
              await sendPasswordResetEmail(auth, profile.email);
              Alert.alert('✅ Envoyé', 'Vérifie ta boîte mail pour réinitialiser ton mot de passe.');
            } catch (e) {
              Alert.alert('Erreur', 'Impossible d\'envoyer l\'email. Réessaye plus tard.');
            }
          },
        },
      ]
    );
  };

  const handleResetProgress = () => {
    Alert.alert(
      '⚠️ Réinitialiser ma progression',
      'Tu perdras tous tes mots appris, tes quiz, ta série et tes jetons. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Réinitialiser',
          style: 'destructive',
          onPress: async () => {
            if (!currentUser) return;
            try {
              await updateDoc(doc(db, 'users', currentUser.uid), {
                tokens: 0,
                hearts: 5,
                streak: 0,
                mistakesCount: 0,
                masteredWordIds: [],
                completedLessonIds: [],
                quizHistory: [],
                unlockedLessons: [],
                unlockedPremium: [],
              });
              Alert.alert('✅ Fait', 'Ta progression a été réinitialisée.');
            } catch (e) {
              Alert.alert('Erreur', 'Impossible de réinitialiser. Réessaye plus tard.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '🚨 Supprimer mon compte',
      'Cette action est définitive. Toutes tes données seront perdues à jamais.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Je confirme la suppression',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Dernière chance',
              'Es-tu VRAIMENT sûr(e) ? Il est impossible de revenir en arrière.',
              [
                { text: 'Non, garder mon compte', style: 'cancel' },
                {
                  text: 'Oui, supprimer',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      if (currentUser) {
                        await deleteDoc(doc(db, 'users', currentUser.uid));
                        await deleteUser(currentUser);
                      }
                      router.replace('/login');
                    } catch (e) {
                      Alert.alert('Erreur', 'Impossible de supprimer le compte. Tu dois te reconnecter récemment pour cette action.');
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          'Apprends le Dioula avec ParlonsLocal ! 🇨🇮🇲🇱 Une app fun pour découvrir les langues locales africaines. Télécharge ici : https://parlonslocal.app',
      });
    } catch (e) {
      // L'utilisateur a annulé le partage
    }
  };

  const handleContact = () => {
    Linking.openURL('mailto:contact@jcrafters.studio?subject=ParlonsLocal%20-%20Retour%20utilisateur');
  };

  const handleRateApp = () => {
    Alert.alert('⭐ Évaluer', 'Le lien vers le store sera disponible dès la publication de l\'application !');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Paramètres</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ═══════════════════════════════ */}
        {/* SECTION 1 : MON PROFIL         */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="👤" title="Mon Profil" />
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Pseudo</Text>
          <View style={styles.pseudoRow}>
            <TextInput
              style={styles.pseudoInput}
              value={pseudo}
              onChangeText={setPseudo}
              placeholder="Ton pseudo"
              placeholderTextColor={COLORS.textMuted}
              maxLength={20}
            />
            <Pressable
              style={[
                styles.saveButton,
                pseudo.trim() === profile.pseudo && styles.saveButtonDisabled,
              ]}
              onPress={handleSavePseudo}
              disabled={pseudo.trim() === profile.pseudo}
            >
              <Text style={styles.saveButtonText}>Sauver</Text>
            </Pressable>
          </View>

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Couleur d'avatar</Text>
          <View style={styles.avatarRow}>
            {AVATAR_COLORS.map((color, index) => (
              <Pressable
                key={color}
                style={[
                  styles.avatarCircle,
                  { backgroundColor: color },
                  selectedAvatar === index && styles.avatarSelected,
                ]}
                onPress={() => handleSaveAvatar(index)}
              >
                {selectedAvatar === index && (
                  <Text style={styles.avatarCheck}>✓</Text>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 2 : APPRENTISSAGE      */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="📚" title="Apprentissage" />
        <View style={styles.card}>
          <SettingRow
            label="Vitesse de prononciation"
            sublabel={speechRate === 'slow' ? 'Lente' : 'Normale'}
            right={
              <ChipSelector
                options={['slow', 'normal'] as const}
                selected={speechRate}
                onSelect={(v) => setSpeechRate(v as 'slow' | 'normal')}
                formatLabel={(v) => (v === 'slow' ? '🐢 Lente' : '🐇 Normale')}
              />
            }
          />
          <View style={styles.divider} />
          <Text style={styles.inCardLabel}>Objectif quotidien</Text>
          <ChipSelector
            options={DAILY_GOAL_OPTIONS}
            selected={dailyGoal}
            onSelect={setDailyGoal}
            formatLabel={(v) => `${v} mots`}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Afficher la phonétique"
            sublabel="Transcription sous les mots"
            right={
              <Switch
                value={showPhonetic}
                onValueChange={setShowPhonetic}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            }
          />
          <View style={styles.divider} />
          <Text style={styles.inCardLabel}>Sens du Quiz</Text>
          <ChipSelector
            options={['fr-dioula', 'dioula-fr'] as const}
            selected={quizDirection}
            onSelect={(v) => setQuizDirection(v as 'fr-dioula' | 'dioula-fr')}
            formatLabel={(v) => (v === 'fr-dioula' ? '🇫🇷 → Dioula' : 'Dioula → 🇫🇷')}
          />
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 3 : JEUX               */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="🎮" title="Jeux" />
        <View style={styles.card}>
          <Text style={styles.inCardLabel}>Difficulté du Quiz</Text>
          <ChipSelector
            options={DIFFICULTY_OPTIONS.map((d) => d.value)}
            selected={quizDifficulty}
            onSelect={setQuizDifficulty}
            formatLabel={(v) => {
              const opt = DIFFICULTY_OPTIONS.find((d) => d.value === v);
              return opt ? `${opt.label} (${opt.timer}s)` : v;
            }}
          />
          <View style={styles.divider} />
          <Text style={styles.inCardLabel}>Questions par partie</Text>
          <ChipSelector
            options={QUIZ_COUNT_OPTIONS}
            selected={quizCount}
            onSelect={setQuizCount}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Sons & Vibrations"
            sublabel="Effets sonores dans les jeux"
            right={
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            }
          />
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 4 : PRÉFÉRENCES        */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="⚙️" title="Préférences Système" />
        <View style={styles.card}>
          <SettingRow
            label="Notifications"
            sublabel="Rappels quotidiens"
            right={
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            }
          />
          {notificationsEnabled && (
            <>
              <View style={styles.divider} />
              <Text style={styles.inCardLabel}>Heure du rappel</Text>
              <ChipSelector
                options={REMINDER_HOURS}
                selected={reminderHour}
                onSelect={handleChangeReminderHour}
                formatLabel={(v) => `${v}h`}
              />
            </>
          )}
          <View style={styles.divider} />
          <Text style={styles.inCardLabel}>Taille de police</Text>
          <ChipSelector
            options={[...FONT_SIZE_OPTIONS]}
            selected={fontSize}
            onSelect={(v) => setFontSize(v as typeof fontSize)}
          />
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 5 : AIDE & COMMUNAUTÉ  */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="🌐" title="Aide & Communauté" />
        <View style={styles.card}>
          <SettingRow label="📧 Nous contacter" onPress={handleContact} />
          <View style={styles.divider} />
          <SettingRow label="⭐ Évaluer l'application" onPress={handleRateApp} />
          <View style={styles.divider} />
          <SettingRow label="📤 Partager l'application" onPress={handleShare} />
          <View style={styles.divider} />
          <SettingRow
            label="📱 Nous suivre"
            onPress={() =>
              Alert.alert(
                'Nos réseaux',
                '🔵 Facebook : J-Crafters Studio\n📸 Instagram : @jcrafters\n🎵 TikTok : @parlonslocal',
                [{ text: 'OK' }]
              )
            }
          />
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 6 : COMPTE & SÉCURITÉ  */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="🔒" title="Compte & Sécurité" />
        <View style={styles.card}>
          <SettingRow
            label="Changer le mot de passe"
            sublabel="Recevoir un email de réinitialisation"
            onPress={handleResetPassword}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Réinitialiser ma progression"
            sublabel="Repartir à zéro"
            onPress={handleResetProgress}
            danger
          />
          <View style={styles.divider} />
          <SettingRow
            label="Supprimer mon compte"
            sublabel="Action définitive et irréversible"
            onPress={handleDeleteAccount}
            danger
          />
        </View>

        {/* ═══════════════════════════════ */}
        {/* SECTION 7 : À PROPOS & LÉGAL   */}
        {/* ═══════════════════════════════ */}
        <SectionHeader icon="📄" title="À propos & Légal" />
        <View style={styles.card}>
          <SettingRow
            label="Version"
            right={<Text style={styles.versionText}>v1.0.0</Text>}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Politique de confidentialité"
            onPress={() =>
              Alert.alert('📜 Confidentialité', 'La politique de confidentialité sera disponible sur notre site web dès la publication.')
            }
          />
          <View style={styles.divider} />
          <SettingRow
            label="Conditions d'utilisation"
            onPress={() =>
              Alert.alert('📜 CGU', 'Les conditions d\'utilisation seront disponibles sur notre site web dès la publication.')
            }
          />
        </View>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>ParlonsLocal</Text>
          <Text style={styles.footerSubtext}>J-Crafters Studio © 2026</Text>
          <Text style={styles.footerSubtext}>Fait avec ❤️ en Côte d'Ivoire 🇨🇮</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
    marginTop: -2,
  },
  headerTitle: {
    ...FONTS.screenTitle,
    color: COLORS.white,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  // ── Section Headers ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  sectionIcon: {
    fontSize: 18,
  },
  sectionTitle: {
    ...FONTS.sectionTitle,
    color: COLORS.text,
  },
  // ── Cards ──
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
    opacity: 0.5,
  },
  // ── Setting Rows ──
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    minHeight: 44,
  },
  settingRowLeft: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  settingRowRight: {},
  settingLabel: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  settingLabelDanger: {
    color: COLORS.error,
  },
  settingSublabel: {
    ...FONTS.caption,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  settingChevron: {
    fontSize: 22,
    color: COLORS.textMuted,
    fontWeight: '300',
  },
  // ── In-Card Labels ──
  inCardLabel: {
    ...FONTS.label,
    color: COLORS.textMuted,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldLabel: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  // ── Pseudo Row ──
  pseudoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pseudoInput: {
    flex: 1,
    height: HEIGHTS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.text,
    ...FONTS.body,
  },
  saveButton: {
    height: HEIGHTS.input,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  saveButtonText: {
    ...FONTS.label,
    color: COLORS.white,
    fontWeight: '700',
  },
  // ── Avatar Row ──
  avatarRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSelected: {
    borderWidth: 3,
    borderColor: COLORS.dark,
  },
  avatarCheck: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  // ── Chips ──
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    ...FONTS.label,
    color: COLORS.text,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  // ── Version ──
  versionText: {
    ...FONTS.body,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  // ── Footer ──
  footer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    paddingVertical: SPACING.lg,
    gap: SPACING.xs,
  },
  footerText: {
    ...FONTS.sectionTitle,
    color: COLORS.primary,
  },
  footerSubtext: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
});
