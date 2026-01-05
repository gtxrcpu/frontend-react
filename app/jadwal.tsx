import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    Dimensions,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRouter } from 'expo-router';
import { ApiService } from '../services/api';
import { ScheduleItem } from '../services/mockData';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 6); // 06:00 to 19:00
const HOUR_HEIGHT = 80;

export default function JadwalScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const isDark = settings.theme === 'dark';
    const scrollViewRef = useRef<ScrollView>(null);

    // Get current day index (0=Sun, 1=Mon, ..., 6=Sat)
    const todayIndex = new Date().getDay();
    // Map Sunday(0) to 0 (default to Mon), Mon(1) to 0, Sat(6) to 5
    const initialDayIndex = todayIndex === 0 ? 0 : todayIndex - 1;

    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedDayIndex, setSelectedDayIndex] = useState(
        initialDayIndex >= 0 && initialDayIndex < DAYS.length ? initialDayIndex : 0
    );
    const [currentTime, setCurrentTime] = useState(new Date());

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const gridColor = isDark ? '#3A3D5A' : '#E0E0E0';

    const fetchData = async () => {
        try {
            setError(null);
            const data = await ApiService.fetchJadwal();
            setSchedule(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Update current time every minute for the red line
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    // Scroll to 7 AM initially
    useEffect(() => {
        if (!loading && scrollViewRef.current) {
            setTimeout(() => {
                scrollViewRef.current?.scrollTo({ y: HOUR_HEIGHT, animated: true });
            }, 500);
        }
    }, [loading]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleRetry = () => {
        setLoading(true);
        fetchData();
    };

    // Helper to get minutes from "HH:mm"
    const getMinutes = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    };

    // Calculate position and height of event
    const getEventStyle = (start: string, end: string) => {
        const startMinutes = getMinutes(start);
        const endMinutes = getMinutes(end);
        const durationMinutes = endMinutes - startMinutes;

        // 06:00 is 360 minutes, which is top: 0
        const startOffset = startMinutes - 360;

        const top = (startOffset / 60) * HOUR_HEIGHT;
        const height = (durationMinutes / 60) * HOUR_HEIGHT;

        return { top, height };
    };

    // Get current time line position
    const getCurrentTimeTop = () => {
        const now = currentTime;
        const minutes = now.getHours() * 60 + now.getMinutes();
        const offset = minutes - 360;
        return (offset / 60) * HOUR_HEIGHT;
    };

    const handlePresensi = (item: ScheduleItem) => {
        Alert.alert(
            "Berhasil Presensi",
            `Anda telah melakukan presensi untuk mata kuliah ${item.mataKuliah}`,
            [
                {
                    text: "Lihat Riwayat",
                    onPress: () => router.push('/presensi')
                },
                { text: "OK" }
            ]
        );
    };

    const selectedDay = DAYS[selectedDayIndex];
    const daySchedule = schedule.filter(item => item.hari === selectedDay);

    // Check if showing today
    const isShowingToday = selectedDay === DAYS[initialDayIndex];

    if (loading) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <LoadingSpinner message="Memuat jadwal..." />
                    </SafeAreaView>
                </LinearGradient>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <ErrorState message={error} onRetry={handleRetry} />
                    </SafeAreaView>
                </LinearGradient>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Header with Back Button */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.backButton, { backgroundColor: cardColor }]}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color={accentColor} />
                        </TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: textColor }]}>Jadwal Kuliah</Text>
                        <View style={{ width: 44 }} />
                    </View>

                    {/* Day Selector */}
                    <View style={styles.daySelectorContainer}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.daySelectorContent}
                        >
                            {DAYS.map((day, index) => {
                                const isSelected = index === selectedDayIndex;
                                const isToday = index === initialDayIndex;
                                return (
                                    <TouchableOpacity
                                        key={day}
                                        style={[
                                            styles.dayChip,
                                            isSelected && { backgroundColor: accentColor },
                                            !isSelected && { backgroundColor: cardColor },
                                            isToday && !isSelected && { borderColor: accentColor, borderWidth: 1 }
                                        ]}
                                        onPress={() => setSelectedDayIndex(index)}
                                    >
                                        <Text style={[
                                            styles.dayChipText,
                                            isSelected ? { color: '#fff' } : { color: textColor }
                                        ]}>
                                            {day.slice(0, 3)}
                                        </Text>
                                        {isToday && (
                                            <View style={[
                                                styles.dot,
                                                { backgroundColor: isSelected ? '#fff' : accentColor }
                                            ]} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>

                    {/* Timeline View */}
                    <View style={[styles.timelineContainer, { backgroundColor: isDark ? '#14172B' : '#FFFFFF' }]}>
                        <View style={[styles.headerRow, { backgroundColor: cardColor, borderBottomColor: gridColor }]}>
                            <Text style={[styles.dateText, { color: textColor }]}>
                                {selectedDay}, {isShowingToday ? new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long' }) : 'Semester Genap'}
                            </Text>
                        </View>

                        <ScrollView
                            ref={scrollViewRef}
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                        >
                            <View style={styles.timeGrid}>
                                {/* Time Labels & Grid Lines */}
                                {HOURS.map((hour) => (
                                    <View key={hour} style={[styles.hourRow, { height: HOUR_HEIGHT, borderBottomColor: gridColor }]}>
                                        <Text style={[styles.hourText, { color: subTextColor }]}>
                                            {`${hour.toString().padStart(2, '0')}:00`}
                                        </Text>
                                        <View style={[styles.gridLine, { backgroundColor: gridColor }]} />
                                    </View>
                                ))}

                                {/* Events */}
                                {daySchedule.map((item) => {
                                    const { top, height } = getEventStyle(item.waktuMulai, item.waktuSelesai);

                                    // Determine styling based on class being passed/active
                                    const isPassed = isShowingToday && getMinutes(item.waktuSelesai) < getMinutes(`${currentTime.getHours()}:${currentTime.getMinutes()}`);
                                    const isActive = isShowingToday &&
                                        getMinutes(item.waktuMulai) <= getMinutes(`${currentTime.getHours()}:${currentTime.getMinutes()}`) &&
                                        getMinutes(item.waktuSelesai) >= getMinutes(`${currentTime.getHours()}:${currentTime.getMinutes()}`);

                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[
                                                styles.eventCard,
                                                {
                                                    top: top + 10,
                                                    height: Math.max(height - 4, 90), // Ensure min height for button space
                                                    backgroundColor: isActive ? '#E8F5E9' : (isDark ? '#2C2E43' : '#E3F2FD'),
                                                    borderLeftColor: isActive ? '#2DCE89' : accentColor,
                                                    zIndex: isActive ? 5 : 1
                                                },
                                                isActive && { shadowColor: '#2DCE89', shadowOpacity: 0.3, elevation: 4 },
                                                isPassed && { opacity: 0.6 }
                                            ]}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={[styles.eventTitle, { color: isActive ? '#1B5E20' : (isDark ? '#eee' : '#1565C0') }]} numberOfLines={1}>
                                                {item.mataKuliah}
                                            </Text>
                                            <Text style={[styles.eventTime, { color: isActive ? '#2E7D32' : (isDark ? '#aaa' : '#546E7A') }]}>
                                                {item.waktuMulai} - {item.waktuSelesai}
                                            </Text>
                                            <View style={styles.eventFooter}>
                                                <View style={styles.eventInfo}>
                                                    <Ionicons name="location" size={12} color={isActive ? '#2E7D32' : (isDark ? '#aaa' : '#546E7A')} />
                                                    <Text style={[styles.eventDetail, { color: isActive ? '#2E7D32' : (isDark ? '#aaa' : '#546E7A') }]}>{item.ruangan}</Text>
                                                </View>
                                                {/* Allow button touch event to bubble or separate? separate is better */}
                                            </View>

                                            {isActive && (
                                                <TouchableOpacity
                                                    style={styles.presensiButton}
                                                    onPress={(e) => {
                                                        e.stopPropagation();
                                                        handlePresensi(item);
                                                    }}
                                                >
                                                    <Ionicons name="finger-print" size={16} color="#FFF" />
                                                    <Text style={styles.presensiButtonText}>Presensi</Text>
                                                </TouchableOpacity>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}

                                {/* Current Time Indicator */}
                                {isShowingToday && (() => {
                                    const top = getCurrentTimeTop();
                                    if (top >= 0 && top <= (HOURS.length * HOUR_HEIGHT)) {
                                        return (
                                            <View style={[styles.currentTimeLine, { top }]}>
                                                <View style={styles.timeDot} />
                                                <View style={styles.timeLine} />
                                            </View>
                                        );
                                    }
                                    return null;
                                })()}
                            </View>
                            <View style={{ height: 40 }} />
                        </ScrollView>
                    </View>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    backButton: {
        padding: 10,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    daySelectorContainer: {
        marginBottom: 10,
    },
    daySelectorContent: {
        paddingHorizontal: 20,
        gap: 10,
        paddingBottom: 4,
    },
    dayChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20, // Capsule shape
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 60,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    dayChipText: {
        fontSize: 14,
        fontWeight: '600',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        marginTop: 4,
    },
    timelineContainer: {
        flex: 1,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
    },
    headerRow: {
        padding: 16,
        borderBottomWidth: 1,
        alignItems: 'center',
    },
    dateText: {
        fontSize: 16,
        fontWeight: '600',
    },
    timeGrid: {
        paddingTop: 10,
        paddingHorizontal: 16,
        position: 'relative',
        minHeight: HOURS.length * HOUR_HEIGHT,
    },
    hourRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderStyle: 'dashed', // Dashed lines for hours
    },
    hourText: {
        width: 50,
        fontSize: 12,
        transform: [{ translateY: -8 }], // Align text with line
    },
    gridLine: {
        flex: 1,
        height: 1,
    },
    eventCard: {
        position: 'absolute',
        left: 60, // Leave space for hour text
        right: 0,
        borderRadius: 8,
        padding: 10,
        borderLeftWidth: 4,
        justifyContent: 'center',
    },
    eventTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    eventTime: {
        fontSize: 12,
        marginBottom: 4,
    },
    eventFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    eventInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    eventDetail: {
        fontSize: 11,
    },
    currentTimeLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    timeDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#FF3B30',
        marginLeft: 45, // Align with hour text
    },
    timeLine: {
        flex: 1,
        height: 2,
        backgroundColor: '#FF3B30',
    },
    presensiButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2DCE89',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        marginTop: 8,
        alignSelf: 'flex-start',
        gap: 6,
    },
    presensiButtonText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
});
