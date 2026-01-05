import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useNotifications } from '../context/NotificationContext';
import { useRouter } from 'expo-router';

export default function NotificationSettingsScreen() {
    const { settings } = useSettings();
    const { 
        preferences, 
        permissionsGranted, 
        isLoadingPreferences,
        updatePreferences,
        requestPermissions 
    } = useNotifications();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [isSaving, setIsSaving] = useState(false);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';

    const handleToggle = async (key: string, value: boolean) => {
        if (!preferences) return;

        try {
            setIsSaving(true);
            await updatePreferences({ [key]: value });
        } catch (error) {
            Alert.alert('Error', 'Gagal menyimpan pengaturan');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRequestPermissions = async () => {
        const granted = await requestPermissions();
        if (!granted) {
            Alert.alert(
                'Izin Ditolak',
                'Untuk menerima notifikasi, aktifkan izin notifikasi di pengaturan perangkat.'
            );
        }
    };

    if (isLoadingPreferences) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <View style={styles.loadingContainer}>
                            <Text style={[styles.loadingText, { color: textColor }]}>
                                Memuat pengaturan...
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
                            <Ionicons name="notifications" size={40} color={accentColor} />
                            <Text style={[styles.title, { color: textColor }]}>
                                Pengaturan Notifikasi
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                Kelola preferensi notifikasi Anda
                            </Text>
                        </View>

                        {/* Permission Status */}
                        {!permissionsGranted && (
                            <View style={[styles.warningCard, { backgroundColor: '#FFF3CD', borderColor: '#FFC107' }]}>
                                <Ionicons name="warning" size={24} color="#FFA000" />
                                <View style={styles.warningContent}>
                                    <Text style={[styles.warningTitle, { color: '#856404' }]}>
                                        Izin Notifikasi Belum Aktif
                                    </Text>
                                    <Text style={[styles.warningText, { color: '#856404' }]}>
                                        Aktifkan izin notifikasi untuk menerima pemberitahuan
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.warningButton}
                                        onPress={handleRequestPermissions}
                                    >
                                        <Text style={styles.warningButtonText}>Aktifkan Sekarang</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        {/* Notification Types */}
                        <View style={[styles.section, { backgroundColor: cardColor }]}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Jenis Notifikasi
                            </Text>
                            <Text style={[styles.sectionSubtitle, { color: subTextColor }]}>
                                Pilih jenis notifikasi yang ingin Anda terima
                            </Text>

                            {/* Tugas Notifications */}
                            <View style={[styles.settingItem, { borderBottomColor: borderColor }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="clipboard" size={24} color="#FB6340" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Notifikasi Tugas
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            Pengingat tugas dan deadline
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.enableTugas ?? true}
                                    onValueChange={(value) => handleToggle('enableTugas', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.enableTugas ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={isSaving || !permissionsGranted}
                                />
                            </View>

                            {/* Dosen Message Notifications */}
                            <View style={[styles.settingItem, { borderBottomColor: borderColor }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="mail" size={24} color="#11CDEF" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Pesan Dosen
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            Pesan dari dosen dan pengajar
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.enableMessageDosen ?? true}
                                    onValueChange={(value) => handleToggle('enableMessageDosen', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.enableMessageDosen ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={isSaving || !permissionsGranted}
                                />
                            </View>

                            {/* Academic Notifications */}
                            <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="school" size={24} color="#2DCE89" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Pengumuman Akademik
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            Informasi akademik dan pengumuman
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.enableMessageAkademik ?? true}
                                    onValueChange={(value) => handleToggle('enableMessageAkademik', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.enableMessageAkademik ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={isSaving || !permissionsGranted}
                                />
                            </View>
                        </View>

                        {/* Sound & Vibration */}
                        <View style={[styles.section, { backgroundColor: cardColor }]}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Suara & Getar
                            </Text>
                            <Text style={[styles.sectionSubtitle, { color: subTextColor }]}>
                                Atur cara notifikasi ditampilkan
                            </Text>

                            {/* Sound */}
                            <View style={[styles.settingItem, { borderBottomColor: borderColor }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="volume-high" size={24} color="#FFA726" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Suara Notifikasi
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            Mainkan suara saat notifikasi masuk
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.enableSound ?? true}
                                    onValueChange={(value) => handleToggle('enableSound', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.enableSound ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={isSaving || !permissionsGranted}
                                />
                            </View>

                            {/* Vibration */}
                            <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="phone-portrait" size={24} color="#8E24AA" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Getar
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            Getarkan perangkat saat notifikasi masuk
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.enableVibration ?? true}
                                    onValueChange={(value) => handleToggle('enableVibration', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.enableVibration ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={isSaving || !permissionsGranted}
                                />
                            </View>
                        </View>

                        {/* Quiet Hours (Optional) */}
                        <View style={[styles.section, { backgroundColor: cardColor }]}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Mode Senyap
                            </Text>
                            <Text style={[styles.sectionSubtitle, { color: subTextColor }]}>
                                Nonaktifkan notifikasi pada jam tertentu
                            </Text>

                            <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
                                <View style={styles.settingLeft}>
                                    <Ionicons name="moon" size={24} color="#5C6BC0" />
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingTitle, { color: textColor }]}>
                                            Jam Senyap
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: subTextColor }]}>
                                            22:00 - 07:00 (Segera hadir)
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={preferences?.quietHoursEnabled ?? false}
                                    onValueChange={(value) => handleToggle('quietHoursEnabled', value)}
                                    trackColor={{ false: '#767577', true: accentColor }}
                                    thumbColor={preferences?.quietHoursEnabled ? '#FFFFFF' : '#f4f3f4'}
                                    disabled={true} // Disabled for now - coming soon
                                />
                            </View>
                        </View>

                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor, borderColor }]}>
                            <Ionicons name="information-circle" size={20} color={accentColor} />
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                Pengaturan ini akan disimpan secara otomatis dan disinkronkan ke semua perangkat Anda.
                            </Text>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '500',
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 12,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
    warningCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        gap: 12,
    },
    warningContent: {
        flex: 1,
    },
    warningTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    warningText: {
        fontSize: 14,
        marginBottom: 12,
    },
    warningButton: {
        backgroundColor: '#FFA000',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    warningButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    section: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 14,
        marginBottom: 16,
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 12,
    },
    settingText: {
        flex: 1,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: 13,
    },
    infoCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
        alignItems: 'flex-start',
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
});
