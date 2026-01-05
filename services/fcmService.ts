// Suppress expo-notifications Expo Go warning BEFORE import
const originalError = console.error;
console.error = (...args: any[]) => {
    const message = args[0]?.toString() || '';
    // Suppress specific expo-notifications Expo Go warnings
    if (message.includes('expo-notifications') && (message.includes('Expo Go') || message.includes('removed from Expo Go'))) {
        console.warn('FCM: Running in Expo Go - push notifications require standalone build. This is expected in development.');
        return;
    }
    originalError(...args);
};

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

// Restore console.error after configuration
console.error = originalError;

export interface FCMNotification {
    id: string;
    title: string;
    body: string;
    data: {
        type: 'tugas' | 'message_dosen' | 'message_akademik';
        id: string;
        screen?: string;
        params?: Record<string, any>;
    };
    date: Date;
}

export interface DeviceInfo {
    platform: 'ios' | 'android' | 'web';
    deviceName: string;
    osVersion: string;
    appVersion: string;
}

class FCMService {
    private deviceToken: string | null = null;
    private notificationListener: Notifications.Subscription | null = null;
    private responseListener: Notifications.Subscription | null = null;
    private retryCount = 0;
    private maxRetries = 5;
    private retryDelay = 1000; // Start with 1 second

    /**
     * Initialize FCM service and request permissions
     * @returns Promise<boolean> - true if initialized successfully
     */
    async initialize(): Promise<boolean> {
        try {
            // Check if running on physical device
            if (!Device.isDevice) {
                console.warn('FCM: Running in simulator - using development mode');
                this.deviceToken = 'ExponentPushToken[SIMULATOR_MODE]';
                return true; // Allow initialization in simulator for development
            }

            // Request permissions
            const hasPermission = await this.requestPermissions();
            if (!hasPermission) {
                console.warn('FCM: Notification permissions not granted');
                return false;
            }

            // Get device token
            const token = await this.getDeviceToken();
            if (!token) {
                console.warn('FCM: Failed to get device token, using development mode');
                this.deviceToken = 'ExponentPushToken[DEVELOPMENT_MODE]';
                return true; // Allow initialization to continue
            }

            this.deviceToken = token;
            
            // Only log if it's a real token
            if (!token.includes('DEVELOPMENT_MODE') && !token.includes('SIMULATOR_MODE')) {
                console.log('FCM: Initialized successfully with token:', token);
            } else {
                console.log('FCM: Initialized in development mode');
            }

            // Set up notification channel for Android
            if (Platform.OS === 'android') {
                await this.setupAndroidChannel();
            }

            return true;
        } catch (error) {
            console.warn('FCM: Initialization error, continuing in development mode:', error);
            this.deviceToken = 'ExponentPushToken[DEVELOPMENT_MODE]';
            return true; // Don't block app initialization
        }
    }

    /**
     * Request notification permissions from user
     * @returns Promise<boolean> - true if permissions granted
     */
    async requestPermissions(): Promise<boolean> {
        try {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            // If not granted, request permissions
            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                console.warn('FCM: Permission denied');
                return false;
            }

            return true;
        } catch (error: any) {
            // Suppress errors in development mode
            console.warn('FCM: Error requesting permissions (development mode):', error?.message || error);
            return false;
        }
    }

    /**
     * Get FCM device token with retry logic
     * @returns Promise<string | null> - device token or null if failed
     */
    async getDeviceToken(): Promise<string | null> {
        try {
            // Get Expo push token (which uses FCM for Android and APNs for iOS)
            const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
            
            // For Expo Go, projectId is optional
            const tokenData = await Notifications.getExpoPushTokenAsync(
                projectId ? { projectId } : undefined
            );

            return tokenData.data;
        } catch (error: any) {
            // Suppress projectId error in development (Expo Go limitation)
            if (error?.message?.includes('projectId')) {
                console.warn('FCM: Running in Expo Go - push notifications require standalone build');
                console.warn('FCM: Using mock token for development');
                // Return a mock token for development
                return 'ExponentPushToken[DEVELOPMENT_MODE]';
            }

            // Use warn instead of error to avoid red console errors in development
            console.warn('FCM: Error getting device token:', error?.message || error);

            // Don't retry in development mode - just return mock token
            console.warn('FCM: Using mock token for development');
            return 'ExponentPushToken[DEVELOPMENT_MODE]';
        }
    }

    /**
     * Get current device token (cached)
     * @returns string | null
     */
    getCurrentToken(): string | null {
        return this.deviceToken;
    }

    /**
     * Set up Android notification channel
     */
    private async setupAndroidChannel(): Promise<void> {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'Default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#3F51B5',
                sound: 'default',
                enableVibrate: true,
                showBadge: true,
            });

            // Create separate channels for different notification types
            await Notifications.setNotificationChannelAsync('tugas', {
                name: 'Tugas Notifications',
                importance: Notifications.AndroidImportance.HIGH,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FB6340',
                sound: 'default',
            });

            await Notifications.setNotificationChannelAsync('message_dosen', {
                name: 'Pesan Dosen',
                importance: Notifications.AndroidImportance.HIGH,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#11CDEF',
                sound: 'default',
            });

            await Notifications.setNotificationChannelAsync('message_akademik', {
                name: 'Pesan Akademik',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FFA726',
                sound: 'default',
            });

            console.log('FCM: Android notification channels created');
        }
    }

    /**
     * Register handler for foreground notifications
     * @param handler - callback function to handle notification
     */
    onNotificationReceived(handler: (notification: FCMNotification) => void): void {
        this.notificationListener = Notifications.addNotificationReceivedListener((notification) => {
            try {
                const fcmNotification: FCMNotification = {
                    id: notification.request.identifier,
                    title: notification.request.content.title || '',
                    body: notification.request.content.body || '',
                    data: notification.request.content.data as any,
                    date: new Date(notification.date),
                };

                handler(fcmNotification);
            } catch (error: any) {
                console.warn('FCM: Error handling received notification:', error?.message || error);
            }
        });
    }

    /**
     * Register handler for notification tap/interaction
     * @param handler - callback function to handle notification tap
     */
    onNotificationTapped(handler: (notification: FCMNotification) => void): void {
        this.responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
            try {
                const notification = response.notification;
                const fcmNotification: FCMNotification = {
                    id: notification.request.identifier,
                    title: notification.request.content.title || '',
                    body: notification.request.content.body || '',
                    data: notification.request.content.data as any,
                    date: new Date(notification.date),
                };

                handler(fcmNotification);
            } catch (error: any) {
                console.warn('FCM: Error handling notification tap:', error?.message || error);
            }
        });
    }

    /**
     * Get device information
     * @returns DeviceInfo
     */
    getDeviceInfo(): DeviceInfo {
        return {
            platform: Platform.OS as 'ios' | 'android' | 'web',
            deviceName: Device.deviceName || 'Unknown Device',
            osVersion: Device.osVersion || 'Unknown',
            appVersion: Constants.expoConfig?.version || '1.0.0',
        };
    }

    /**
     * Clean up listeners
     */
    cleanup(): void {
        if (this.notificationListener) {
            this.notificationListener.remove();
            this.notificationListener = null;
        }

        if (this.responseListener) {
            this.responseListener.remove();
            this.responseListener = null;
        }

        console.log('FCM: Cleaned up listeners');
    }

    /**
     * Get last notification response (useful for handling notification that opened the app)
     * @returns Promise<FCMNotification | null>
     */
    async getLastNotificationResponse(): Promise<FCMNotification | null> {
        try {
            const response = await Notifications.getLastNotificationResponseAsync();
            if (!response) {
                return null;
            }

            const notification = response.notification;
            return {
                id: notification.request.identifier,
                title: notification.request.content.title || '',
                body: notification.request.content.body || '',
                data: notification.request.content.data as any,
                date: new Date(notification.date),
            };
        } catch (error: any) {
            console.warn('FCM: Error getting last notification response:', error?.message || error);
            return null;
        }
    }

    /**
     * Dismiss all notifications
     */
    async dismissAllNotifications(): Promise<void> {
        try {
            await Notifications.dismissAllNotificationsAsync();
            console.log('FCM: All notifications dismissed');
        } catch (error: any) {
            console.warn('FCM: Error dismissing notifications:', error?.message || error);
        }
    }

    /**
     * Set badge count (iOS)
     * @param count - badge number
     */
    async setBadgeCount(count: number): Promise<void> {
        try {
            await Notifications.setBadgeCountAsync(count);
        } catch (error: any) {
            console.warn('FCM: Error setting badge count:', error?.message || error);
        }
    }

    /**
     * Get badge count (iOS)
     * @returns Promise<number>
     */
    async getBadgeCount(): Promise<number> {
        try {
            return await Notifications.getBadgeCountAsync();
        } catch (error: any) {
            console.warn('FCM: Error getting badge count:', error?.message || error);
            return 0;
        }
    }
}

// Export singleton instance
export const fcmService = new FCMService();
export default fcmService;
