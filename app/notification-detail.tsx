import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { JadwalItem } from '../services/scheduledNotificationService';

export default function NotificationDetailScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const params = useLocalSearchParams();
    const isDark = settings.theme === 'dark';

    // Parse notification data from params
    const notificationData = params.data ? JSON.parse(params.data as string) : null;
    const jadwal: JadwalItem[] = notificationData?.jadwal || [];
    const userType = notificationData?.userType || 'mahasiswa';
    const kelasType = notificationData?.kelasType || 'R';

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';

    const mataKuliahList = jadwal.map(j => j.mataKuliah).join(' / ');
    const message = userType === 'dosen'
        ? `Hari ini Anda ada mengajar mata kuliah: ${mataKuliahList}`
        : `Hari ini Anda ada kuliah mata kuliah: ${mataKuliahList}`;

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Back Button */}
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: cardColor }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color={accentColor} />
                        <Text style={[styles.backText, { color: textColor }]}>Kembali</Text>
                    </TouchableOpacity>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={[styles.iconCircle, { backgroundColor: accentColor }]}>
                                <Ionicons name="calendar" size={40} color="#FFFFFF" />
                            </View>
                            <Text style={[styles.title, { color: textColor }]}>
                                Jadwal Kuliah Hari Ini
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                {new Date().toLocaleDateString('id-ID', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </Text>
                        </View>

                        {/* Message Card */}
                        <View style={[styles.messageCard, { backgroundColor: cardColor }]}>
                            <Ionicons name="notifications" size={24} color={accentColor} />
                            <Text style={[styles.messageText, { color: textColor }]}>
                                {message}
                            </Text>
                        </View>

                        {/* Jadwal List */}
                        {jadwal.length > 0 ? (
                            <View style={styles.jadwalContainer}>
                                <Text style={[styles.sectionTitle, { color: textColor }]}>
                                    Detail Jadwal
                                </Text>
                                {jadwal.map((item, index) => (
                                    <View
                                        key={item.id}
                                        style={[
                                            styles.jadwalCard,
                                            { backgroundColor: cardColor, borderColor },
                                        ]}
                                    >
                                        {/* Mata Kuliah */}
                                        <View style={styles.jadwalHeader}>
                                            <Text style={[styles.mataKuliah, { color: textColor }]}>
                                                {item.mataKuliah}
                                            </Text>
                                            <View style={[styles.badge, { backgroundColor: accentColor }]}>
                                                <Text style={styles.badgeText}>{item.kode}</Text>
                                            </View>
                                        </View>

                                        {/* Time */}
                                        <View style={styles.jadwalRow}>
                                            <Ionicons name="time" size={18} color={accentColor} />
                                            <Text style={[styles.jadwalLabel, { color: subTextColor }]}>
                                                Waktu:
                                            </Text>
                                            <Text style={[styles.jadwalValue, { color: textColor }]}>
                                                {item.jamMulai} - {item.jamSelesai}
                                            </Text>
                                        </View>

                                        {/* Room */}
                                        <View style={styles.jadwalRow}>
                                            <Ionicons name="location" size={18} color={accentColor} />
                                            <Text style={[styles.jadwalLabel, { color: subTextColor }]}>
                                                Ruangan:
                                            </Text>
                                            <Text style={[styles.jadwalValue, { color: textColor }]}>
                                                {item.ruangan}
                                            </Text>
                                        </View>

                                        {/* Dosen */}
                                        <View style={styles.jadwalRow}>
                                            <Ionicons name="person" size={18} color={accentColor} />
                                            <Text style={[styles.jadwalLabel, { color: subTextColor }]}>
                                                Dosen:
                                            </Text>
                                            <Text style={[styles.jadwalValue, { color: textColor }]}>
                                                {item.dosen}
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <View style={[styles.emptyCard, { backgroundColor: cardColor }]}>
                                <Ionicons name="calendar-outline" size={48} color={subTextColor} />
                                <Text style={[styles.emptyText, { color: subTextColor }]}>
                                    Tidak ada jadwal untuk hari ini
                                </Text>
                            </View>
                        )}

                        {/* View Full Calendar Button */}
                        <TouchableOpacity
                            style={[styles.calendarButton, { backgroundColor: accentColor }]}
                            onPress={() => router.push('/jadwal-calendar' as any)}
                        >
                            <Ionicons name="calendar" size={24} color="#FFFFFF" />
                            <Text style={styles.calendarButtonText}>
                                Lihat Jadwal Lengkap
                            </Text>
                            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                        </TouchableOpacity>

                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor, borderColor }]}>
                            <Ionicons name="information-circle" size={20} color={accentColor} />
                            <View style={styles.infoContent}>
                                <Text style={[styles.infoText, { color: subTextColor }]}>
                                    Notifikasi ini dikirim otomatis setiap hari berdasarkan pengaturan waktu Anda.
                                </Text>
                                <TouchableOpacity
                                    style={[styles.settingsLink, { marginTop: 8 }]}
                                    onPress={() => router.push('/notification-time-settings' as any)}
                                >
                                    <Text style={[styles.settingsLinkText, { color: accentColor }]}>
                                        Ubah Pengaturan Waktu
                                    </Text>
                                    <Ionicons name="chevron-forward" size={16} color={accentColor} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ height: 30 }} />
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
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
        borderRadius: 12,
        alignSelf: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    backText: {
        fontSize: 16,
        fontWeight: '600',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
    messageCard: {
        flexDirection: 'row',
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        gap: 12,
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    messageText: {
        flex: 1,
        fontSize: 16,
        lineHeight: 24,
    },
    jadwalContainer: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    jadwalCard: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    jadwalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    mataKuliah: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    jadwalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    jadwalLabel: {
        fontSize: 14,
        width: 70,
    },
    jadwalValue: {
        fontSize: 14,
        flex: 1,
    },
    emptyCard: {
        padding: 40,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 12,
        textAlign: 'center',
    },
    infoCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
        alignItems: 'flex-start',
    },
    infoContent: {
        flex: 1,
    },
    infoText: {
        fontSize: 13,
        lineHeight: 18,
    },
    settingsLink: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    settingsLinkText: {
        fontSize: 14,
        fontWeight: '600',
    },
    calendarButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    calendarButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
});
