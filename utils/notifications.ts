// utils/notifications.ts
// ParlonsLocal — Service de gestion des notifications
// J-Crafters Studio — 2026

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configuration du comportement des notifications quand l'app est ouverte
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as Notifications.NotificationBehavior),
});

/**
 * Enregistre l'appareil pour les notifications push et retourne le token.
 */
export async function registerForPushNotificationsAsync() {
  let token;

  // Depuis SDK 53, Expo Go ne supporte plus les push notifications Android.
  // On annule tout de suite la configuration si on est dans Expo Go pour éviter le plantage.
  if (Constants.appOwnership === 'expo') {
    console.log('Mode Expo Go détecté. Notifications Push ignorées.');
    return null;
  }

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    } catch (e) {
      console.log('Erreur setNotificationChannelAsync:', e);
    }
  }

  if (Device.isDevice) {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Permission de notification refusée !');
        return null;
      }

      const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
      
      if (!projectId) {
        console.log('Project ID manquant (EAS non configuré). Token push ignoré.');
        return null;
      }

      token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    } catch (e) {
      console.error("Erreur lors de la récupération du token:", e);
    }
  } else {
    console.log('Les notifications nécessitent un appareil physique.');
  }

  return token;
}

/**
 * Planifie un rappel quotidien pour l'utilisateur.
 */
export async function scheduleDailyReminder(hour: number = 19, minute: number = 0) {
  // Annuler les anciens rappels
  await Notifications.cancelAllScheduledNotificationsAsync();

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "C'est l'heure d'apprendre ! 📚",
        body: "Viens faire ta leçon quotidienne pour ne pas perdre ta série (streak) !",
        data: { screen: '/lessons' },
      },
      trigger: {
        type: 'calendar',
        hour,
        minute,
        repeats: true,
      } as any,
    });
    console.log(`Rappel programmé à ${hour}:${minute}`);
  } catch (e) {
    console.log("Erreur lors de la programmation du rappel :", e);
  }
}
