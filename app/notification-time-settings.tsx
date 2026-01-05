import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as authApi from '../services/authApi';
import { rescheduleNotifications } from '../services/scheduledNotificationService';

export default function NotificationTimeSettingsScreen() {
    const { settings } = useSettings();
    const { user, refreshProfile } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [regularTime, setRegularTime] = useState(() => {
        const time = user?.notificationTime?.regular || '06:00';
        const [hour, minute] = time.split(':').map(Number);
        const date = new Date();
        date.setHours(hour, minute, 0, 0);
        return date;
    });

    const [nonRegularTime, setNonRegularTime] = useState(() => {
        const time = user?.notificationTime?.nonRegular || '15:00';
        const [hour, minute] = time.split(':').map(Number);
        const date = new Date();
        date.setHours(hour, minute, 0, 0);
        return date;
    });

    const [showRegularPicker, setShowRegularPicker] = useState(false);
    const [showNonRegularPicker, setShowNonRegularPicker] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';

    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);

            const regularTimeStr = formatTime(regularTime);
            const nonRegularTimeStr = formatTime(nonRegularTime);

            await authApi.updateProfile({
                notificationTime: {
                    regular: regularTimeStr,
                    nonRegular: nonRegularTimeStr,
                },
            });

            await refreshProfile();

            // Reschedule notifications with new times
            if (user) {
                const updatedUser = {
                    ...user,
                    notificationTime: {
                        regular: regularTimeStr,
                        nonRegular: nonRegularTimeStr,
                    },
                };
                await rescheduleNotifications(updatedUser);
            }

            Alert.alert(
                'Berhasil',
                'Pengaturan waktu notifikasi berhasil disimpan dan dijadwalkan ulang',
                [
                    {
                        text: 'OK',
                        onPress: () => router.back(),
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Gagal menyimpan pengaturan');
        } finally {
            setIsSaving(false);
        }
    };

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
                            <Ionicons name="time" size={40} color={accentColor} />
                            <Text style={[styles.title, { color: textColor }]}>
                                Waktu Notifikasi
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                Atur waktu notifikasi jadwal kuliah harian
                            </Text>
                        </View>

                        {/* User Info */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor, borderColor }]}>
                            <View style={styles.infoRow}>
                                <Ionicons name="person" size={20} color={accentColor} />
                                <Text style={[styles.infoLabel, { color: subTextColor }]}>
                                    Tipe User:
                                </Text>
                                <Text style={[styles.infoValue, { color: textColor }]}>
                                    {user?.userType === 'mahasiswa' ? 'Mahasiswa' : 'Dosen'}
                                </Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons name="school" size={20} color={accentColor} />
                                <Text style={[styles.infoLabel, { color: subTextColor }]}>
                                    Kelas:
                                </Text>
                                <Text style={[styles.infoValue, { color: textColor }]}>
                                    {user?.kelasType === 'R' ? 'Reguler' : 'Non-Reguler'}
                                </Text>
                            </View>
                        </View>

                        {/* Regular Class Time */}
                        <View style={[styles.section, { backgroundColor: cardColor }]}>
                            <View style={styles.sectionHeader}>
                                <Ionicons name="sunny" size={24} color="#FFA726" />
                                <View style={styles.sectionHeaderText}>
                                    <Text style={[styles.sectionTitle, { color: textColor }]}>
                                        Kelas Reguler
                                    </Text>
                                    <Text style={[styles.sectionSubtitle, { color: subTextColor }]}>
                                        Notifikasi untuk kelas pagi
                                    </Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.timeButton, { borderColor }]}
                                onPress={() => setShowRegularPicker(true)}
                            >
                                <Ionicons name="time-outline" size={24} color={accentColor} />
                                <Text style={[styles.timeText, { color: textColor }]}>
                                    {formatTime(regularTime)}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                            </TouchableOpacity>

                            {showRegularPicker && (
                                <DateTimePicker
                                    value={regularTime}
                                    mode="time"
                                    is24Hour={true}
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(event, selectedDate) => {
                                        setShowRegularPicker(Platform.OS === 'ios');
                                        if (selectedDate) {
                                            setRegularTime(selectedDate);
                                        }
                                    }}
                                />
                            )}
                        </View>

                        {/* Non-Regular Class Time */}
                        <View style={[styles.section, { backgroundColor: cardColor }]}>
                            <View style={styles.sectionHeader}>
                                <Ionicons name="moon" size={24} color="#5C6BC0" />
                                <View style={styles.sectionHeaderText}>
                                    <Text style={[styles.sectionTitle, { color: textColor }]}>
                                        Kelas Non-Reguler
                                    </Text>
                                    <Text style={[styles.sectionSubtitle, { color: subTextColor }]}>
                                        Notifikasi untuk kelas sore/malam
                                    </Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.timeButton, { borderColor }]}
                                onPress={() => setShowNonRegularPicker(true)}
                            >
                                <Ionicons name="time-outline" size={24} color={accentColor} />
                                <Text style={[styles.timeText, { color: textColor }]}>
                                    {formatTime(nonRegularTime)}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                            </TouchableOpacity>

                            {showNonRegularPicker && (
                                <DateTimePicker
                                    value={nonRegularTime}
                                    mode="time"
                                    is24Hour={true}
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={(event, selectedDate) => {
                                        setShowNonRegularPicker(Platform.OS === 'ios');
                                        if (selectedDate) {
                                            setNonRegularTime(selectedDate);
                                        }
                                    }}
                                />
                            )}
                        </View>

                        {/* Info */}
                        <View style={[styles.helpCard, { backgroundColor: cardColor, borderColor }]}>
                            <Ionicons name="information-circle" size={20} color={accentColor} />
                            <Text style={[styles.helpText, { color: subTextColor }]}>
                                Notifikasi akan dikirim setiap hari pada waktu yang Anda tentukan jika ada jadwal kuliah.
                                {'\n\n'}
                                {user?.userType === 'mahasiswa'
                                    ? 'Pesan: "Hari ini Anda ada kuliah mata kuliah: X / Y / Z"'
                                    : 'Pesan: "Hari ini Anda ada mengajar mata kuliah: X / Y / Z"'}
                            </Text>
                        </View>

                        {/* Save Button */}
                        <TouchableOpacity
                            style={[
                                styles.saveButton,
                                { backgroundColor: accentColor },
                                isSaving && styles.saveButtonDisabled,
                            ]}
                            onPress={handleSave}
                            disabled={isSaving}
                        >
                            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                            <Text style={styles.saveButtonText}>
                                {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                            </Text>
                        </TouchableOpacity>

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
    infoCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        gap: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    infoLabel: {
        fontSize: 14,
        flex: 1,
    },
    infoValue: {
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
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    sectionHeaderText: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    sectionSubtitle: {
        fontSize: 14,
    },
    timeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
    },
    timeText: {
        flex: 1,
        fontSize: 24,
        fontWeight: '600',
    },
    helpCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    helpText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
