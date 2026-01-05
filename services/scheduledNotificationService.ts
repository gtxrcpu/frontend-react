import * as Notifications from 'expo-notifications';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../context/AuthContext';

export interface JadwalItem {
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    mataKuliah: string;
    kode: string;
    ruangan: string;
    dosen: string;
}

/**
 * Get current day name in Indonesian
 */
function getCurrentDayName(): string {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const today = new Date();
    return days[today.getDay()];
}

/**
 * Get jadwal for today from Firebase
 */
export async function getJadwalForToday(nim: string): Promise<JadwalItem[]> {
    try {
        const todayName = getCurrentDayName();
        const jadwalRef = collection(db, `students/${nim}/jadwal`);
        
        // Get all jadwal and filter by day
        const snapshot = await getDocs(jadwalRef);
        const jadwal: JadwalItem[] = [];
        
        snapshot.forEach((doc) => {
            const data = doc.data() as JadwalItem;
            if (data.hari === todayName) {
                jadwal.push({
                    id: doc.id,
                    ...data,
                });
            }
        });

        return jadwal;
    } catch (error: any) {
        console.warn('Error fetching jadwal:', error?.message || error);
        return [];
    }
}

/**
 * Schedule daily notifications based on user settings
 */
export async function scheduleDailyNotifications(user: User): Promise<void> {
    try {
        // Cancel all existing scheduled notifications
        await Notifications.cancelAllScheduledNotificationsAsync();

        // Get today's jadwal
        const jadwal = await getJadwalForToday(user.nim);

        if (jadwal.length === 0) {
            console.log('No jadwal for today, skipping notification scheduling');
            return;
        }

        // Format mata kuliah list
        const mataKuliahList = jadwal.map(j => j.mataKuliah).join(' / ');

        // Determine message based on user type
        const message = user.userType === 'dosen'
            ? `Hari ini Anda ada mengajar mata kuliah: ${mataKuliahList}`
            : `Hari ini Anda ada kuliah mata kuliah: ${mataKuliahList}`;

        // Get notification time based on kelas type
        const notificationTime = user.kelasType === 'R'
            ? user.notificationTime?.regular || '06:00'
            : user.notificationTime?.nonRegular || '15:00';

        const [hour, minute] = notificationTime.split(':').map(Number);

        // Schedule daily repeating notification
        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Jadwal Kuliah Hari Ini',
                body: message,
                data: {
                    type: 'jadwal',
                    jadwal: jadwal,
                    userType: user.userType,
                    kelasType: user.kelasType,
                },
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger: {
                hour,
                minute,
                repeats: true,
            },
        });

        console.log(`✅ Scheduled daily notification at ${notificationTime} (ID: ${notificationId})`);
        console.log(`📅 Jadwal for today: ${mataKuliahList}`);
    } catch (error: any) {
        console.warn('Error scheduling notifications:', error?.message || error);
    }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllScheduledNotifications(): Promise<void> {
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        console.log('✅ Cancelled all scheduled notifications');
    } catch (error: any) {
        console.warn('Error cancelling notifications:', error?.message || error);
    }
}

/**
 * Get all scheduled notifications (for debugging)
 */
export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
        const notifications = await Notifications.getAllScheduledNotificationsAsync();
        console.log(`📋 Scheduled notifications: ${notifications.length}`);
        return notifications;
    } catch (error: any) {
        console.warn('Error getting scheduled notifications:', error?.message || error);
        return [];
    }
}

/**
 * Reschedule notifications (call this when user updates settings)
 */
export async function rescheduleNotifications(user: User): Promise<void> {
    console.log('🔄 Rescheduling notifications...');
    await scheduleDailyNotifications(user);
}
