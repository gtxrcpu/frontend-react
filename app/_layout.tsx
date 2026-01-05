import { Slot, useRouter, useSegments } from 'expo-router';
import { SettingsProvider } from '../context/SettingsContext';
import { StudentProvider } from '../context/StudentContext';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { TaskProvider } from '../context/TaskContext';
import { NotificationProvider } from '../context/NotificationContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import NotificationBannerWrapper from '../components/NotificationBannerWrapper';
import { scheduleDailyNotifications } from '../services/scheduledNotificationService';
import { scheduleAutoDailyNotifications, scheduleTestNotification } from '../services/autoScheduleNotificationService';

function RootLayoutNav() {
  const { isAuthenticated, isLoading, mustChangePassword, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Schedule daily notifications when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user && !mustChangePassword) {
      // Schedule manual notifications (from settings)
      scheduleDailyNotifications(user).catch((error) => {
        console.warn('Failed to schedule notifications:', error);
      });
      
      // Schedule automatic jadwal notifications (06:00 for R, 15:00 for NR)
      scheduleAutoDailyNotifications(user).catch((error) => {
        console.warn('Failed to schedule auto jadwal notifications:', error);
      });
      
      // 🧪 DEMO: Schedule TEST notification for 2 minutes from now
      scheduleTestNotification(user).catch((error) => {
        console.warn('Failed to schedule test notification:', error);
      });
    }
  }, [isAuthenticated, user, mustChangePassword]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'login';
    const inChangePassword = segments[0] === 'change-password';
    const inFirebaseRoutes = segments[0] === 'firebase-test' || segments[0] === 'firebase-init';

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Check if must change password
      if (mustChangePassword) {
        router.replace('/change-password');
      } else {
        router.replace('/(tabs)');
      }
    } else if (isAuthenticated && mustChangePassword && !inChangePassword) {
      // Force user to change password
      router.replace('/change-password');
    }
  }, [isAuthenticated, isLoading, mustChangePassword, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <Slot />
      <NotificationBannerWrapper />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AuthProvider>
          <StudentProvider>
            <TaskProvider>
              <NotificationProvider>
                <RootLayoutNav />
                <StatusBar style="auto" />
              </NotificationProvider>
            </TaskProvider>
          </StudentProvider>
        </AuthProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

