import { ScheduleItem } from './mockData';

export interface UpcomingClass {
    kode: string;
    nama: string;
    ruang: string;
    waktu: string;
    dosen: string;
    day: string;
    startTime: Date;
    endTime: Date;
    minutesUntil: number;
    kelasType?: 'R' | 'NR'; // R = Reguler, NR = Non-Reguler
}

// Get current day in Indonesian
const getCurrentDay = (): string => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[new Date().getDay()];
};

// Parse time string to Date object (HH:mm)
const parseTime = (timeStr: string): Date => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
};

// Get today's schedule
export const getTodaySchedule = (schedule: ScheduleItem[]): ScheduleItem | null => {
    const today = getCurrentDay();
    return schedule.find((s) => s.hari === today) || null;
};

// Get next 3 upcoming classes
// Get next 3 upcoming classes
export const getUpcomingClasses = (schedule: ScheduleItem[]): UpcomingClass[] => {
    const now = new Date();
    const currentDay = getCurrentDay();
    const upcoming: UpcomingClass[] = [];

    // Get today's classes
    const todayClasses = schedule.filter((s) => s.hari === currentDay);

    todayClasses.forEach((mk) => {
        const startTime = parseTime(mk.waktuMulai);
        // Calculate end time
        const endTime = parseTime(mk.waktuSelesai);

        const minutesUntil = Math.floor((startTime.getTime() - now.getTime()) / 60000);

        if (minutesUntil > -120) { // Keep classes visible for 2 hours after start
            upcoming.push({
                kode: mk.kode,
                nama: mk.mataKuliah,
                ruang: mk.ruangan,
                waktu: `${mk.waktuMulai} - ${mk.waktuSelesai}`,
                dosen: mk.dosen,
                day: currentDay,
                startTime,
                endTime,
                minutesUntil,
                kelasType: (mk as any).kelasType || 'R', // Default to R if not specified
            });
        }
    });

    // Sort by time
    upcoming.sort((a, b) => a.minutesUntil - b.minutesUntil);

    return upcoming.slice(0, 3);
};

// Get current class (if any)
export const getCurrentClass = (schedule: ScheduleItem[]): UpcomingClass | null => {
    const upcoming = getUpcomingClasses(schedule);
    const now = new Date();

    for (const cls of upcoming) {
        if (now >= cls.startTime && now <= cls.endTime) {
            return cls;
        }
    }

    return null;
};

// Get next class
export const getNextClass = (schedule: ScheduleItem[]): UpcomingClass | null => {
    const upcoming = getUpcomingClasses(schedule);
    const now = new Date();

    for (const cls of upcoming) {
        if (cls.startTime > now) {
            return cls;
        }
    }

    return null;
};

// Format time until class
export const formatTimeUntil = (minutes: number): string => {
    if (minutes < 0) {
        return 'Sedang berlangsung';
    }

    if (minutes === 0) {
        return 'Dimulai sekarang';
    }

    if (minutes < 60) {
        return `${minutes} menit lagi`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours} jam lagi`;
    }

    return `${hours} jam ${remainingMinutes} menit lagi`;
};

// Check if class is happening now
export const isClassNow = (cls: UpcomingClass): boolean => {
    const now = new Date();
    return now >= cls.startTime && now <= cls.endTime;
};

// Check if class is upcoming soon (within 30 minutes)
export const isClassSoon = (cls: UpcomingClass): boolean => {
    return cls.minutesUntil > 0 && cls.minutesUntil <= 30;
};
