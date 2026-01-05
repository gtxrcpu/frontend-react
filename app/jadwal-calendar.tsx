import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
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
    kelasType: 'R' | 'NR'; // R = Reguler, NR = Non-Reguler
}

type JadwalStatus = 'completed' | 'ongoing' | 'upcoming' | 'future';

export default function JadwalCalendarScreen() {
    const { settings } = useSettings();
    const { user } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [jadwalData, setJadwalData] = useState<JadwalItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';

    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const today = days[currentTime.getDay()];

    // Update current time every minute
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    // Fetch jadwal from Firebase
    useEffect(() => {
        fetchJadwal();
    }, [user]);

    const fetchJadwal = async () => {
        if (!user) return;

        try {
            setIsLoading(true);
            const jadwalRef = collection(db, `students/${user.nim}/jadwal`);
            const snapshot = await getDocs(jadwalRef);

            const data: JadwalItem[] = [];
            snapshot.forEach((doc) => {
                data.push({
                    id: doc.id,
                    ...doc.data(),
                } as JadwalItem);
            });

            // Sort by day and time
            const dayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
            data.sort((a, b) => {
                const dayDiff = dayOrder.indexOf(a.hari) - dayOrder.indexOf(b.hari);
                if (dayDiff !== 0) return dayDiff;
                return a.jamMulai.localeCompare(b.jamMulai);
            });

            setJadwalData(data);
        } catch (error: any) {
            console.warn('Error fetching jadwal:', error?.message || error);
        } finally {
            setIsLoading(false);
        }
    };

    const getJadwalStatus = (jadwal: JadwalItem): JadwalStatus => {
        if (jadwal.hari !== today) {
            return 'future';
        }

        const now = currentTime;
        const [startHour, startMinute] = jadwal.jamMulai.split(':').map(Number);
        const [endHour, endMinute] = jadwal.jamSelesai.split(':').map(Number);

        const startTime = new Date(now);
        startTime.setHours(startHour, startMinute, 0, 0);

        const endTime = new Date(now);
        endTime.setHours(endHour, endMinute, 0, 0);

        if (now < startTime) {
            return 'upcoming';
        } else if (now >= startTime && now <= endTime) {
            return 'ongoing';
        } else {
            return 'completed';
        }
    };

    const getStatusColor = (status: JadwalStatus): string => {
        switch (status) {
            case 'completed':
                return '#9E9E9E'; // Gray
            case 'ongoing':
                return '#4CAF50'; // Green
            case 'upcoming':
                return '#FF9800'; // Orange
            case 'future':
                return accentColor; // Blue
        }
    };

    const getStatusText = (status: JadwalStatus): string => {
        switch (status) {
            case 'completed':
                return 'Selesai';
            case 'ongoing':
                return 'Sedang Berlangsung';
            case 'upcoming':
                return 'Akan Datang';
            case 'future':
                return '';
        }
    };

    const getStatusIcon = (status: JadwalStatus): any => {
        switch (status) {
            case 'completed':
                return 'checkmark-circle';
            case 'ongoing':
                return 'play-circle';
            case 'upcoming':
                return 'time';
            case 'future':
                return 'calendar';
        }
    };

    // Group jadwal by day
    const groupedJadwal = jadwalData.reduce((acc, jadwal) => {
        if (!acc[jadwal.hari]) {
            acc[jadwal.hari] = [];
        }
        acc[jadwal.hari].push(jadwal);
        return acc;
    }, {} as Record<string, JadwalItem[]>);

    const dayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

    if (isLoading) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={accentColor} />
                            <Text style={[styles.loadingText, { color: textColor }]}>
                                Memuat jadwal...
                            </Text>
                        </View>
                    </SafeAreaView>
                </LinearGradient>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Header */}
                    <View style={[styles.header, { backgroundColor: cardColor }]}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color={accentColor} />
                        </TouchableOpacity>
                        <View style={styles.headerContent}>
                            <Text style={[styles.headerTitle, { color: textColor }]}>
                                Jadwal Kuliah
                            </Text>
                            <Text style={[styles.headerSubtitle, { color: subTextColor }]}>
                                {currentTime.toLocaleDateString('id-ID', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.refreshButton}
                            onPress={fetchJadwal}
                        >
                            <Ionicons name="refresh" size={24} color={accentColor} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Current Time Indicator */}
                        <View style={[styles.timeIndicator, { backgroundColor: cardColor }]}>
                            <Ionicons name="time" size={20} color={accentColor} />
                            <Text style={[styles.timeText, { color: textColor }]}>
                                Waktu Sekarang: {currentTime.toLocaleTimeString('id-ID', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </Text>
                        </View>

                        {/* Calendar View */}
                        {dayOrder.map((day) => {
                            const dayJadwal = groupedJadwal[day] || [];
                            const isToday = day === today;

                            if (dayJadwal.length === 0) return null;

                            return (
                                <View key={day} style={styles.daySection}>
                                    {/* Day Header */}
                                    <View
                                        style={[
                                            styles.dayHeader,
                                            { backgroundColor: isToday ? accentColor : cardColor },
                                        ]}
                                    >
                                        <Ionicons
                                            name={isToday ? 'today' : 'calendar-outline'}
                                            size={20}
                                            color={isToday ? '#FFFFFF' : textColor}
                                        />
                                        <Text
                                            style={[
                                                styles.dayTitle,
                                                { color: isToday ? '#FFFFFF' : textColor },
                                            ]}
                                        >
                                            {day}
                                        </Text>
                                        {isToday && (
                                            <View style={styles.todayBadge}>
                                                <Text style={styles.todayBadgeText}>HARI INI</Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* Jadwal Items */}
                                    {dayJadwal.map((jadwal) => {
                                        const status = getJadwalStatus(jadwal);
                                        const statusColor = getStatusColor(status);
                                        const statusText = getStatusText(status);
                                        const statusIcon = getStatusIcon(status);

                                        return (
                                            <View
                                                key={jadwal.id}
                                                style={[
                                                    styles.jadwalCard,
                                                    {
                                                        backgroundColor: cardColor,
                                                        borderLeftColor: statusColor,
                                                        borderLeftWidth: 4,
                                                        opacity: status === 'completed' ? 0.6 : 1,
                                                    },
                                                ]}
                                            >
                                                {/* Time */}
                                                <View style={styles.jadwalTime}>
                                                    <Ionicons
                                                        name="time-outline"
                                                        size={16}
                                                        color={statusColor}
                                                    />
                                                    <Text
                                                        style={[
                                                            styles.timeRange,
                                                            { color: statusColor },
                                                        ]}
                                                    >
                                                        {jadwal.jamMulai} - {jadwal.jamSelesai}
                                                    </Text>
                                                </View>

                                                {/* Course Info */}
                                                <View style={styles.jadwalContent}>
                                                    <View style={styles.courseHeader}>
                                                        <Text
                                                            style={[
                                                                styles.courseName,
                                                                { color: textColor },
                                                            ]}
                                                        >
                                                            {jadwal.mataKuliah}
                                                        </Text>
                                                        <View style={styles.badgeContainer}>
                                                            {/* Kelas Type Badge (R/NR) */}
                                                            <View
                                                                style={[
                                                                    styles.kelasTypeBadge,
                                                                    {
                                                                        backgroundColor:
                                                                            jadwal.kelasType === 'R'
                                                                                ? '#3F51B5'
                                                                                : '#FF9500',
                                                                    },
                                                                ]}
                                                            >
                                                                <Text style={styles.kelasTypeBadgeText}>
                                                                    {jadwal.kelasType}
                                                                </Text>
                                                            </View>
                                                            {/* Course Code Badge */}
                                                            <View
                                                                style={[
                                                                    styles.courseCode,
                                                                    { backgroundColor: statusColor },
                                                                ]}
                                                            >
                                                                <Text style={styles.courseCodeText}>
                                                                    {jadwal.kode}
                                                                </Text>
                                                            </View>
                                                        </View>
                                                    </View>

                                                    <View style={styles.courseDetails}>
                                                        <View style={styles.detailRow}>
                                                            <Ionicons
                                                                name="location"
                                                                size={14}
                                                                color={subTextColor}
                                                            />
                                                            <Text
                                                                style={[
                                                                    styles.detailText,
                                                                    { color: subTextColor },
                                                                ]}
                                                            >
                                                                {jadwal.ruangan}
                                                            </Text>
                                                        </View>
                                                        <View style={styles.detailRow}>
                                                            <Ionicons
                                                                name="person"
                                                                size={14}
                                                                color={subTextColor}
                                                            />
                                                            <Text
                                                                style={[
                                                                    styles.detailText,
                                                                    { color: subTextColor },
                                                                ]}
                                                            >
                                                                {jadwal.dosen}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    {/* Status Badge */}
                                                    {isToday && statusText && (
                                                        <View
                                                            style={[
                                                                styles.statusBadge,
                                                                { backgroundColor: statusColor + '20' },
                                                            ]}
                                                        >
                                                            <Ionicons
                                                                name={statusIcon}
                                                                size={14}
                                                                color={statusColor}
                                                            />
                                                            <Text
                                                                style={[
                                                                    styles.statusText,
                                                                    { color: statusColor },
                                                                ]}
                                                            >
                                                                {statusText}
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            );
                        })}

                        {jadwalData.length === 0 && (
                            <View style={[styles.emptyState, { backgroundColor: cardColor }]}>
                                <Ionicons name="calendar-outline" size={64} color={subTextColor} />
                                <Text style={[styles.emptyText, { color: textColor }]}>
                                    Tidak ada jadwal
                                </Text>
                                <Text style={[styles.emptySubtext, { color: subTextColor }]}>
                                    Jadwal kuliah Anda akan muncul di sini
                                </Text>
                            </View>
                        )}
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '500',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    backButton: {
        padding: 8,
    },
    headerContent: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    headerSubtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    refreshButton: {
        padding: 8,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 100,
    },
    timeIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    timeText: {
        fontSize: 14,
        fontWeight: '600',
    },
    daySection: {
        marginBottom: 24,
    },
    dayHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    dayTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    todayBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    todayBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    jadwalCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    jadwalTime: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    timeRange: {
        fontSize: 14,
        fontWeight: '600',
    },
    jadwalContent: {
        gap: 8,
    },
    courseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    courseName: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    badgeContainer: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    kelasTypeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        minWidth: 45,
        alignItems: 'center',
    },
    kelasTypeBadgeText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    courseCode: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    courseCodeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    courseDetails: {
        gap: 6,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailText: {
        fontSize: 13,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    emptyState: {
        padding: 40,
        borderRadius: 16,
        alignItems: 'center',
        gap: 12,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    emptySubtext: {
        fontSize: 14,
        textAlign: 'center',
    },
});
