import * as Notifications from 'expo-notifications';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

interface JadwalItem {
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    mataKuliah: string;
    kode: string;
    ruangan: string;
    dosen: string;
    kelasType: 'R' | 'NR';
}

interface User {
    nim: string;
    name: string;
    userType: 'mahasiswa' | 'dosen';
    kelasType: 'R' | 'NR';
}

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/**
 * Schedule automatic daily notifications for class schedules
 * - Regular class (R): 06:00 AM
 * - Non-Regular class (NR): 03:00 PM (15:00)
 */
export async function scheduleAutoDailyNotifications(user: User): Promise<void> {
    try {
        console.log('📅 Scheduling auto daily notifications for:', user.nim);

        // Cancel all existing scheduled notifications first
        await Notifications.cancelAllScheduledNotificationsAsync();

        // Schedule for each day of the week
        for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
            const dayName = DAYS[dayIndex];
            
            // Fetch jadwal for this day
            const jadwalForDay = await getJadwalForDay(user.nim, dayName);
            
            if (jadwalForDay.length === 0) {
                console.log(`No classes on ${dayName}, skipping notification`);
                continue;
            }

            // Filter by kelasType
            const regularClasses = jadwalForDay.filter(j => j.kelasType === 'R');
            const nonRegularClasses = jadwalForDay.filter(j => j.kelasType === 'NR');

            // Schedule notification for Regular classes at 06:00
            if (regularClasses.length > 0 && user.kelasType === 'R') {
                await scheduleNotificationForDay(
                    dayIndex,
                    6, // 06:00 AM
                    0,
                    regularClasses,
                    user.userType
                );
            }

            // Schedule notification for Non-Regular classes at 15:00
            if (nonRegularClasses.length > 0 && user.kelasType === 'NR') {
                await scheduleNotificationForDay(
                    dayIndex,
                    15, // 03:00 PM
                    0,
                    nonRegularClasses,
                    user.userType
                );
            }
        }

        console.log('✅ Auto daily notifications scheduled successfully');
    } catch (error) {
        console.error('❌ Error scheduling auto daily notifications:', error);
        throw error;
    }
}

/**
 * Get jadwal for a specific day
 */
async function getJadwalForDay(nim: string, hari: string): Promise<JadwalItem[]> {
    try {
        const jadwalRef = collection(db, `students/${nim}/jadwal`);
        const q = query(jadwalRef, where('hari', '==', hari));
        const snapshot = await getDocs(q);

        const jadwal: JadwalItem[] = [];
        snapshot.forEach((doc) => {
            jadwal.push({
                id: doc.id,
                ...doc.data(),
            } as JadwalItem);
        });

        return jadwal;
    } catch (error) {
        console.error(`Error fetching jadwal for ${hari}:`, error);
        return [];
    }
}

/**
 * Schedule notification for a specific day and time
 */
async function scheduleNotificationForDay(
    dayOfWeek: number,
    hour: number,
    minute: number,
    classes: JadwalItem[],
    userType: 'mahasiswa' | 'dosen'
): Promise<void> {
    try {
        // Generate message
        const mataKuliahList = classes.map(c => c.mataKuliah).join(' / ');
        
        const title = userType === 'mahasiswa' 
            ? '📚 Jadwal Kuliah Hari Ini'
            : '👨‍🏫 Jadwal Mengajar Hari Ini';
        
        const body = userType === 'mahasiswa'
            ? `Hari ini Anda ada kuliah mata kuliah: ${mataKuliahList}`
            : `Hari ini Anda ada mengajar mata kuliah: ${mataKuliahList}`;

        // Schedule notification
        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: 'jadwal_harian',
                    classes: classes.map(c => c.mataKuliah),
                    userType,
                },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
                weekday: dayOfWeek === 0 ? 1 : dayOfWeek + 1, // expo uses 1-7, Sunday = 1
                hour,
                minute,
                repeats: true,
            },
        });

        console.log(`✅ Scheduled notification for ${DAYS[dayOfWeek]} at ${hour}:${minute.toString().padStart(2, '0')}`);
    } catch (error) {
        console.error('Error scheduling notification:', error);
    }
}

/**
 * Cancel all auto scheduled notifications
 */
export async function cancelAutoDailyNotifications(): Promise<void> {
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        console.log('✅ All auto daily notifications cancelled');
    } catch (error) {
        console.error('❌ Error cancelling notifications:', error);
    }
}

/**
 * Schedule a TEST notification for 2 minutes from now (for demo purposes)
 */
export async function scheduleTestNotification(user: User): Promise<void> {
    try {
        console.log('🧪 Scheduling TEST notification for 2 minutes from now...');

        const now = new Date();
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const today = days[now.getDay()];

        // Get today's jadwal
        const jadwalToday = await getJadwalForDay(user.nim, today);

        if (jadwalToday.length === 0) {
            console.log('No classes today for test notification');
            return;
        }

        // Filter by user's kelasType
        const relevantClasses = jadwalToday.filter(j => j.kelasType === user.kelasType);

        if (relevantClasses.length === 0) {
            console.log(`No ${user.kelasType} classes today for test notification`);
            return;
        }

        // Generate message
        const mataKuliahList = relevantClasses.map(c => c.mataKuliah).join(' / ');
        
        const title = user.userType === 'mahasiswa' 
            ? '📚 Jadwal Kuliah Hari Ini'
            : '👨‍🏫 Jadwal Mengajar Hari Ini';
        
        const body = user.userType === 'mahasiswa'
            ? `Hari ini Anda ada kuliah mata kuliah: ${mataKuliahList}`
            : `Hari ini Anda ada mengajar mata kuliah: ${mataKuliahList}`;

        // Schedule for 2 minutes from now
        const triggerSeconds = 120; // 2 minutes = 120 seconds

        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: 'jadwal_harian_test',
                    classes: relevantClasses.map(c => c.mataKuliah),
                    userType: user.userType,
                },
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: triggerSeconds,
                repeats: false,
            },
        });

        const triggerDate = new Date(now.getTime() + triggerSeconds * 1000);

        console.log(`✅ TEST notification scheduled for ${triggerDate.toLocaleTimeString('id-ID')}`);
        console.log(`📋 Classes: ${mataKuliahList}`);
    } catch (error) {
        console.error('❌ Error scheduling test notification:', error);
    }
}
