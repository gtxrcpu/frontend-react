import * as Notifications from 'expo-notifications';
import { Schedule } from './mockData';
import { getUpcomingClasses, UpcomingClass } from './calendarService';

export interface ClassNotificationSettings {
    enabled: boolean;
    reminderTimes: number[]; // Minutes before class [30, 15, 10]
}

// Schedule notifications for a single class
export const scheduleClassReminder = async (
    cls: UpcomingClass,
    minutesBefore: number
): Promise<string | null> => {
    try {
        const triggerTime = new Date(cls.startTime.getTime() - minutesBefore * 60000);
        const now = new Date();

        // Don't schedule if trigger time has passed
        if (triggerTime <= now) {
            return null;
        }

        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: `🎓 Kelas ${minutesBefore} menit lagi`,
                body: `${cls.nama} (${cls.kode})\n${cls.waktu} - ${cls.ruang}\nDosen: ${cls.dosen}`,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: 'class_reminder',
                    classCode: cls.kode,
                    className: cls.nama,
                    room: cls.ruang,
                    time: cls.waktu,
                    actionUrl: '/jadwal',
                },
            },
            trigger: triggerTime,
        });

        console.log(`Scheduled notification for ${cls.nama} at ${triggerTime.toLocaleTimeString()}`);
        return notificationId;
    } catch (error) {
        console.error('Error scheduling class reminder:', error);
        return null;
    }
};

// Schedule notifications for all upcoming classes
export const scheduleAllClassNotifications = async (
    schedule: Schedule[],
    settings: ClassNotificationSettings
): Promise<void> => {
    if (!settings.enabled) {
        console.log('Class notifications disabled');
        return;
    }

    try {
        // Cancel existing class notifications first
        await cancelClassNotifications();

        const upcomingClasses = getUpcomingClasses(schedule);

        for (const cls of upcomingClasses) {
            for (const minutesBefore of settings.reminderTimes) {
                await scheduleClassReminder(cls, minutesBefore);
            }
        }

        console.log(`Scheduled notifications for ${upcomingClasses.length} classes`);
    } catch (error) {
        console.error('Error scheduling class notifications:', error);
    }
};

// Cancel all class notifications
export const cancelClassNotifications = async (): Promise<void> => {
    try {
        const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();

        for (const notification of scheduledNotifications) {
            const data = notification.content.data;
            if (data.type === 'class_reminder') {
                await Notifications.cancelScheduledNotificationAsync(notification.identifier);
            }
        }

        console.log('Cancelled all class notifications');
    } catch (error) {
        console.error('Error cancelling class notifications:', error);
    }
};

// Get all scheduled class notifications
export const getScheduledClassNotifications = async (): Promise<Notifications.NotificationRequest[]> => {
    try {
        const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
        return scheduledNotifications.filter(
            (n) => n.content.data.type === 'class_reminder'
        );
    } catch (error) {
        console.error('Error getting scheduled notifications:', error);
        return [];
    }
};

// Schedule daily class notifications (run once per day)
export const scheduleDailyClassNotifications = async (
    schedule: Schedule[],
    settings: ClassNotificationSettings
): Promise<void> => {
    // This should be called once per day (e.g., at midnight)
    // to schedule notifications for the next day's classes
    await scheduleAllClassNotifications(schedule, settings);
};

// Test notification for class reminder
export const sendTestClassNotification = async (): Promise<void> => {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '🎓 Kelas 10 menit lagi',
                body: 'Pemrograman Mobile (TIF301)\n08:00 - 10:00 - Lab 301\nDosen: Dr. Budi Santoso',
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: 'class_reminder',
                    classCode: 'TIF301',
                    className: 'Pemrograman Mobile',
                    actionUrl: '/jadwal',
                },
            },
            trigger: null, // Immediate
        });
    } catch (error) {
        console.error('Error sending test class notification:', error);
    }
};
