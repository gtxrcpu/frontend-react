import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fcmService, FCMNotification } from '../services/fcmService';
import { notificationApi, NotificationPreferences } from '../services/notificationApi';
import { useAuth } from './AuthContext';
import { handleNotificationNavigation } from '../services/notificationNavigation';

const PREFERENCES_KEY = '@notification_preferences';
const NOTIFICATIONS_KEY = '@notification_history';

interface NotificationContextType {
    // Device token
    deviceToken: string | null;
    
    // Permissions
    permissionsGranted: boolean;
    
    // Preferences
    preferences: NotificationPreferences | null;
    
    // Notification history
    notifications: FCMNotification[];
    
    // Current foreground notification (for banner)
    currentNotification: FCMNotification | null;
    
    // Loading states
    isInitializing: boolean;
    isLoadingPreferences: boolean;
    
    // Actions
    requestPermissions: () => Promise<boolean>;
    updatePreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;
    markAsRead: (notificationId: string) => Promise<void>;
    clearNotifications: () => Promise<void>;
    refreshToken: () => Promise<void>;
    dismissCurrentNotification: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const DEFAULT_PREFERENCES: Omit<NotificationPreferences, 'nim'> = {
    enableTugas: true,
    enableMessageDosen: true,
    enableMessageAkademik: true,
    enableSound: true,
    enableVibration: true,
    quietHoursEnabled: false,
};

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { user, isAuthenticated } = useAuth();
    
    const [deviceToken, setDeviceToken] = useState<string | null>(null);
    const [permissionsGranted, setPermissionsGranted] = useState(false);
    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
    const [notifications, setNotifications] = useState<FCMNotification[]>([]);
    const [currentNotification, setCurrentNotification] = useState<FCMNotification | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [isLoadingPreferences, setIsLoadingPreferences] = useState(false);

    // Initialize FCM when user is authenticated
    useEffect(() => {
        if (isAuthenticated && user?.nim) {
            initializeFCM();
        } else {
            // Clean up when user logs out
            cleanupFCM();
        }

        return () => {
            fcmService.cleanup();
        };
    }, [isAuthenticated, user?.nim]);

    // Load preferences from AsyncStorage on mount
    useEffect(() => {
        loadPreferencesFromStorage();
    }, []);

    // Load notification history from AsyncStorage
    useEffect(() => {
        loadNotificationHistory();
    }, []);

    /**
     * Initialize FCM service
     */
    const initializeFCM = async () => {
        try {
            setIsInitializing(true);
            console.log('NotificationContext: Initializing FCM...');

            // Initialize FCM service
            const initialized = await fcmService.initialize();
            
            if (!initialized) {
                console.warn('NotificationContext: FCM initialization failed');
                setIsInitializing(false);
                return;
            }

            // Get device token
            const token = fcmService.getCurrentToken();
            if (token) {
                setDeviceToken(token);
                setPermissionsGranted(true);

                // Register token with backend
                if (user?.nim) {
                    await registerTokenWithBackend(user.nim, token);
                }
            }

            // Set up notification handlers
            setupNotificationHandlers();

            // Load preferences from backend
            if (user?.nim) {
                await loadPreferencesFromBackend(user.nim);
            }

            console.log('NotificationContext: FCM initialized successfully');
        } catch (error: any) {
            console.warn('NotificationContext: Error initializing FCM:', error?.message || error);
        } finally {
            setIsInitializing(false);
        }
    };

    /**
     * Register device token with backend
     */
    const registerTokenWithBackend = async (nim: string, token: string) => {
        try {
            const deviceInfo = fcmService.getDeviceInfo();
            const response = await notificationApi.registerDeviceToken(nim, token, deviceInfo);
            
            if (response.success) {
                console.log('NotificationContext: Token registered with backend');
            } else {
                console.warn('NotificationContext: Failed to register token:', response.error);
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error registering token:', error?.message || error);
        }
    };

    /**
     * Set up notification handlers
     */
    const setupNotificationHandlers = () => {
        // Handle foreground notifications
        fcmService.onNotificationReceived((notification) => {
            console.log('NotificationContext: Notification received:', notification);
            
            // Show banner
            setCurrentNotification(notification);
            
            // Add to history
            addNotificationToHistory(notification);
            
            // Report delivery to backend
            notificationApi.reportDeliveryStatus(notification.id, 'delivered');
        });

        // Handle notification taps
        fcmService.onNotificationTapped((notification) => {
            console.log('NotificationContext: Notification tapped:', notification);
            
            // Report tap to backend
            if (user?.nim) {
                notificationApi.reportNotificationTap(notification.id, user.nim);
            }
            
            // Mark as read
            markAsRead(notification.id);
            
            // Navigate to appropriate screen
            if (notification.data) {
                handleNotificationNavigation(notification.data);
            }
        });
    };

    /**
     * Add notification to history
     */
    const addNotificationToHistory = async (notification: FCMNotification) => {
        try {
            const updatedNotifications = [notification, ...notifications].slice(0, 50); // Keep last 50
            setNotifications(updatedNotifications);
            
            // Save to AsyncStorage
            await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
        } catch (error: any) {
            console.warn('NotificationContext: Error saving notification:', error?.message || error);
        }
    };

    /**
     * Load notification history from AsyncStorage
     */
    const loadNotificationHistory = async () => {
        try {
            const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                setNotifications(parsed);
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error loading notification history:', error?.message || error);
        }
    };

    /**
     * Load preferences from AsyncStorage
     */
    const loadPreferencesFromStorage = async () => {
        try {
            const stored = await AsyncStorage.getItem(PREFERENCES_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                setPreferences(parsed);
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error loading preferences:', error?.message || error);
        }
    };

    /**
     * Load preferences from backend
     */
    const loadPreferencesFromBackend = async (nim: string) => {
        try {
            setIsLoadingPreferences(true);
            const response = await notificationApi.getNotificationPreferences(nim);
            
            if (response.success && response.data) {
                setPreferences(response.data);
                await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(response.data));
            } else {
                // Create default preferences
                const defaultPrefs: NotificationPreferences = {
                    nim,
                    ...DEFAULT_PREFERENCES,
                };
                setPreferences(defaultPrefs);
                await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(defaultPrefs));
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error loading preferences from backend:', error?.message || error);
        } finally {
            setIsLoadingPreferences(false);
        }
    };

    /**
     * Request notification permissions
     */
    const requestPermissions = async (): Promise<boolean> => {
        try {
            const granted = await fcmService.requestPermissions();
            setPermissionsGranted(granted);
            
            if (granted && user?.nim) {
                // Get token and register
                const token = await fcmService.getDeviceToken();
                if (token) {
                    setDeviceToken(token);
                    await registerTokenWithBackend(user.nim, token);
                }
            }
            
            return granted;
        } catch (error: any) {
            console.warn('NotificationContext: Error requesting permissions:', error?.message || error);
            return false;
        }
    };

    /**
     * Update notification preferences
     */
    const updatePreferences = async (prefs: Partial<NotificationPreferences>) => {
        try {
            if (!user?.nim) {
                throw new Error('User not authenticated');
            }

            const updatedPrefs: NotificationPreferences = {
                ...preferences!,
                ...prefs,
                nim: user.nim,
            };

            // Update local state
            setPreferences(updatedPrefs);
            
            // Save to AsyncStorage
            await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(updatedPrefs));
            
            // Update on backend
            const response = await notificationApi.updateNotificationPreferences(user.nim, prefs);
            
            if (!response.success) {
                console.warn('NotificationContext: Failed to update preferences on backend:', response.error);
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error updating preferences:', error?.message || error);
            throw error;
        }
    };

    /**
     * Mark notification as read
     */
    const markAsRead = async (notificationId: string) => {
        try {
            // Update local state
            const updatedNotifications = notifications.map(notif =>
                notif.id === notificationId ? { ...notif, read: true } : notif
            );
            setNotifications(updatedNotifications);
            
            // Save to AsyncStorage
            await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications));
            
            // Update on backend
            if (user?.nim) {
                await notificationApi.markNotificationAsRead(user.nim, notificationId);
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error marking notification as read:', error?.message || error);
        }
    };

    /**
     * Clear all notifications
     */
    const clearNotifications = async () => {
        try {
            setNotifications([]);
            await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
            await fcmService.dismissAllNotifications();
            await fcmService.setBadgeCount(0);
        } catch (error: any) {
            console.warn('NotificationContext: Error clearing notifications:', error?.message || error);
        }
    };

    /**
     * Refresh device token
     */
    const refreshToken = async () => {
        try {
            if (!user?.nim) {
                throw new Error('User not authenticated');
            }

            const newToken = await fcmService.getDeviceToken();
            if (newToken && newToken !== deviceToken) {
                setDeviceToken(newToken);
                
                // Update token on backend
                if (deviceToken) {
                    await notificationApi.updateDeviceToken(user.nim, deviceToken, newToken);
                } else {
                    await registerTokenWithBackend(user.nim, newToken);
                }
            }
        } catch (error: any) {
            console.warn('NotificationContext: Error refreshing token:', error?.message || error);
        }
    };

    /**
     * Clean up FCM when user logs out
     */
    const cleanupFCM = async () => {
        try {
            if (deviceToken && user?.nim) {
                // Unregister token from backend
                await notificationApi.unregisterDeviceToken(user.nim, deviceToken);
            }
            
            // Clear local state
            setDeviceToken(null);
            setPermissionsGranted(false);
            setPreferences(null);
            
            // Clean up FCM service
            fcmService.cleanup();
        } catch (error: any) {
            console.warn('NotificationContext: Error cleaning up FCM:', error?.message || error);
        }
    };

    /**
     * Dismiss current notification banner
     */
    const dismissCurrentNotification = () => {
        setCurrentNotification(null);
    };

    const value: NotificationContextType = {
        deviceToken,
        permissionsGranted,
        preferences,
        notifications,
        currentNotification,
        isInitializing,
        isLoadingPreferences,
        requestPermissions,
        updatePreferences,
        markAsRead,
        clearNotifications,
        refreshToken,
        dismissCurrentNotification,
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}
