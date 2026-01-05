import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRouter } from 'expo-router';
import { mockPresensiData, Attendance, ScheduleItem } from '../services/mockData';
import { ApiService } from '../services/api';
import { getCurrentClass, UpcomingClass } from '../services/calendarService';

export default function PresensiScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [history, setHistory] = useState<Attendance[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({ hadir: 0, izin: 0, sakit: 0, alpha: 0, percentage: 0 });
    const [activeClass, setActiveClass] = useState<UpcomingClass | null>(null);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        // Load history and stats
        setHistory(mockPresensiData);
        calculateStats(mockPresensiData);

        // Load schedule to find active class
        try {
            const scheduleData = await ApiService.fetchJadwal();
            setSchedule(scheduleData);
            const current = getCurrentClass(scheduleData);
            setActiveClass(current);
        } catch (e) {
            console.error(e);
        }
    };

    const calculateStats = (data: Attendance[]) => {
        const counts = data.reduce((acc, curr) => {
            acc[curr.status.toLowerCase()] = (acc[curr.status.toLowerCase()] || 0) + 1;
            return acc;
        }, { hadir: 0, izin: 0, sakit: 0, alpha: 0 } as any);

        const total = data.length;
        const percentage = total > 0 ? (counts.hadir / total) * 100 : 0;

        setStats({
            hadir: counts.hadir,
            izin: counts.izin,
            sakit: counts.sakit,
            alpha: counts.alpha,
            percentage
        });
    };

    const handleAttendance = (status: 'Hadir' | 'Izin' | 'Sakit') => {
        if (!activeClass) return;

        Alert.alert(
            "Konfirmasi Presensi",
            `Simpan status ${status} untuk mata kuliah ${activeClass.nama}?`,
            [
                { text: "Batal", style: 'cancel' },
                {
                    text: "Simpan",
                    onPress: () => {
                        // Mock adding to history
                        const newRecord: Attendance = {
                            id: Date.now().toString(),
                            mataKuliah: activeClass.nama,
                            kode: activeClass.kode,
                            pertemuan: 13, // Mock meeting number
                            tanggal: new Date().toISOString().split('T')[0],
                            status: status,
                            waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                            topik: 'Topik Minggu Ini'
                        };

                        const newHistory = [newRecord, ...history];
                        setHistory(newHistory);
                        calculateStats(newHistory);

                        // Hide active class card logic usually happens on backend, 
                        // but here we just show success
                        Alert.alert("Berhasil", "Data presensi tersimpan!");
                    }
                }
            ]
        );
    };

    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => {
            loadData();
            setRefreshing(false);
        }, 1000);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Hadir': return '#2DCE89';
            case 'Izin': return '#11CDEF';
            case 'Sakit': return '#FFA726';
            case 'Alpha': return '#F5365C';
            default: return subTextColor;
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            style={[styles.backButton, { backgroundColor: cardColor }]}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back" size={24} color={accentColor} />
                        </TouchableOpacity>
                        <Text style={[styles.title, { color: textColor }]}>Presensi</Text>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.content}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                    >
                        {/* Active Class Input */}
                        {activeClass && (
                            <View style={[styles.inputCard, { backgroundColor: cardColor, borderColor: '#2DCE89' }]}>
                                <View style={styles.activeLabelContainer}>
                                    <View style={styles.pulsingDot} />
                                    <Text style={styles.activeLabel}>Kelas Sedang Berlangsung</Text>
                                </View>

                                <Text style={[styles.activeClassTitle, { color: textColor }]}>{activeClass.nama}</Text>
                                <Text style={[styles.activeClassInfo, { color: subTextColor }]}>
                                    {activeClass.waktu} • {activeClass.ruang}
                                </Text>

                                <Text style={[styles.inputLabel, { color: subTextColor }]}>Input Kehadiran:</Text>
                                <View style={styles.actionGrid}>
                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: '#2DCE89' }]}
                                        onPress={() => handleAttendance('Hadir')}
                                    >
                                        <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                                        <Text style={styles.actionText}>Hadir</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: '#11CDEF' }]}
                                        onPress={() => handleAttendance('Izin')}
                                    >
                                        <Ionicons name="mail" size={24} color="#FFF" />
                                        <Text style={styles.actionText}>Izin</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: '#FFA726' }]}
                                        onPress={() => handleAttendance('Sakit')}
                                    >
                                        <Ionicons name="medkit" size={24} color="#FFF" />
                                        <Text style={styles.actionText}>Sakit</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        {/* Stats Card */}
                        <View style={[styles.statsCard, { backgroundColor: cardColor }]}>
                            <View style={styles.percentageContainer}>
                                <Text style={[styles.percentageText, { color: accentColor }]}>
                                    {stats.percentage.toFixed(0)}%
                                </Text>
                                <Text style={[styles.percentageLabel, { color: subTextColor }]}>
                                    Kehadiran
                                </Text>
                            </View>
                            <View style={styles.statsGrid}>
                                <View style={styles.statItem}>
                                    <Text style={[styles.statValue, { color: '#2DCE89' }]}>{stats.hadir}</Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>Hadir</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={[styles.statValue, { color: '#11CDEF' }]}>{stats.izin}</Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>Izin</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={[styles.statValue, { color: '#FFA726' }]}>{stats.sakit}</Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>Sakit</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={[styles.statValue, { color: '#F5365C' }]}>{stats.alpha}</Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>Alpha</Text>
                                </View>
                            </View>
                        </View>

                        <Text style={[styles.sectionTitle, { color: textColor }]}>Riwayat Kehadiran</Text>

                        {history.map((item) => (
                            <View key={item.id} style={[styles.historyCard, { backgroundColor: cardColor }]}>
                                <View style={styles.historyLeft}>
                                    <View style={[styles.dateBox, { backgroundColor: accentColor + '20' }]}>
                                        <Text style={[styles.dateDay, { color: accentColor }]}>
                                            {item.tanggal.split('-')[2]}
                                        </Text>
                                        <Text style={[styles.dateMonth, { color: accentColor }]}>
                                            {new Date(item.tanggal).toLocaleString('default', { month: 'short' })}
                                        </Text>
                                    </View>
                                    <View>
                                        <Text style={[styles.historyTitle, { color: textColor }]}>
                                            {item.mataKuliah}
                                        </Text>
                                        <Text style={[styles.historySubtitle, { color: subTextColor }]}>
                                            Pertemuan {item.pertemuan} • {item.waktu}
                                        </Text>
                                    </View>
                                </View>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                                        {item.status}
                                    </Text>
                                </View>
                            </View>
                        ))}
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
    content: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    backButton: {
        padding: 8,
        borderRadius: 12,
        marginRight: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    statsCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    percentageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingRight: 20,
        borderRightWidth: 1,
        borderRightColor: '#EEE',
    },
    percentageText: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    percentageLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    statsGrid: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        paddingLeft: 10,
    },
    statItem: {
        alignItems: 'center',
        width: '45%',
        marginBottom: 8,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    historyCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    historyLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    dateBox: {
        width: 50,
        height: 50,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    dateDay: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    dateMonth: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    historyTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    historySubtitle: {
        fontSize: 12,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    inputCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        shadowColor: '#2DCE89',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    activeLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    pulsingDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#2DCE89',
        marginRight: 8,
    },
    activeLabel: {
        color: '#2DCE89',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    activeClassTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    activeClassInfo: {
        fontSize: 14,
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        marginBottom: 12,
    },
    actionGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    actionText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
