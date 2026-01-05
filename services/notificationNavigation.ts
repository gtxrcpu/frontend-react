/**
 * Notification Navigation Service
 * Handles navigation when user taps on notifications
 */

import { router } from 'expo-router';

export interface NotificationData {
    type: 'tugas' | 'message_dosen' | 'message_akademik' | 'jadwal';
    id?: string;
    screen?: string;
    params?: Record<string, any>;
    jadwal?: any[];
    userType?: 'mahasiswa' | 'dosen';
    kelasType?: 'R' | 'NR';
}

/**
 * Navigate to appropriate screen based on notification type
 * @param data - Notification data containing type and navigation info
 */
export function handleNotificationNavigation(data: NotificationData): void {
    try {
        console.log('NotificationNavigation: Handling navigation for:', data);

        switch (data.type) {
            case 'tugas':
                // Navigate to tugas screen
                // If specific task ID is provided, could navigate to task detail
                if (data.id) {
                    router.push({
                        pathname: '/tugas',
                        params: { taskId: data.id }
                    });
                } else {
                    router.push('/tugas');
                }
                break;

            case 'message_dosen':
                // Navigate to messages or pengumuman screen
                // For now, navigate to pengumuman as we don't have a dedicated messages screen
                router.push('/pengumuman');
                break;

            case 'message_akademik':
                // Navigate to pengumuman (academic announcements)
                if (data.id) {
                    router.push({
                        pathname: '/pengumuman',
                        params: { announcementId: data.id }
                    });
                } else {
                    router.push('/pengumuman');
                }
                break;

            case 'jadwal':
                // Navigate to notification detail screen with jadwal data
                router.push({
                    pathname: '/notification-detail' as any,
                    params: {
                        data: JSON.stringify({
                            jadwal: data.jadwal || [],
                            userType: data.userType || 'mahasiswa',
                            kelasType: data.kelasType || 'R',
                        })
                    }
                });
                break;

            default:
                console.warn('NotificationNavigation: Unknown notification type:', data.type);
                // Default to home screen
                router.push('/(tabs)');
        }
    } catch (error) {
        console.warn('NotificationNavigation: Error navigating:', error);
        // Fallback to home screen on error
        router.push('/(tabs)');
    }
}

/**
 * Get screen name from notification type
 * @param type - Notification type
 * @returns Screen name
 */
export function getScreenFromNotificationType(type: string): string {
    switch (type) {
        case 'tugas':
            return '/tugas';
        case 'message_dosen':
        case 'message_akademik':
            return '/pengumuman';
        case 'jadwal':
            return '/notification-detail';
        default:
            return '/(tabs)';
    }
}

/**
 * Create notification data object
 * @param type - Notification type
 * @param id - Entity ID
 * @param additionalParams - Additional parameters
 * @returns NotificationData object
 */
export function createNotificationData(
    type: 'tugas' | 'message_dosen' | 'message_akademik' | 'jadwal',
    id?: string,
    additionalParams?: Record<string, any>
): NotificationData {
    return {
        type,
        id,
        screen: getScreenFromNotificationType(type),
        params: additionalParams,
    };
}
