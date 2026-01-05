import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { simulateNotifications } from '../services/notificationTypes';
import { useRouter } from 'expo-router';

export default function NotificationDemoScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const isDark = settings.theme === 'dark';
    const [lastNotification, setLastNotification] = useState<string>('');

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const sendNotification = async (type: 'assignment' | 'lecturer' | 'academic') => {
        try {
            if (type === 'assignment') {
                await simulateNotifications.newAssignment();
                setLastNotification('📚 Tugas Baru dari Dosen');
            } else if (type === 'lecturer') {
                await simulateNotifications.lecturerMessage();
                setLastNotification('💬 Pesan dari Dosen');
            } else {
                await simulateNotifications.academicMessage();
                setLastNotification('🎓 Pesan Akademik');
            }

            Alert.alert(
                'Notification Sent!',
                'Check your notification panel (top right on web, notification bar on mobile)',
                [{ text: 'OK' }]
            );
        } catch (error) {
            Alert.alert('Error', 'Failed to send notification');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isDark ? '#0A0E27' : '#F5F5F5' }]}>
            {/* Back Button */}
            <TouchableOpacity
                style={[styles.backButton, { backgroundColor: cardColor }]}
                onPress={() => router.back()}
            >
                <Ionicons name="arrow-back" size={24} color={accentColor} />
                <Text style={[styles.backText, { color: textColor }]}>Kembali</Text>
            </TouchableOpacity>

            <View style={[styles.card, { backgroundColor: cardColor }]}>
                <Ionicons name="notifications" size={64} color="#5C6BC0" style={styles.icon} />

                <Text style={[styles.title, { color: textColor }]}>
                    Test Notifications
                </Text>

                <Text style={[styles.description, { color: subTextColor }]}>
                    Tap any button below to send a test notification
                </Text>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: '#2DCE89' }]}
                        onPress={() => sendNotification('assignment')}
                    >
                        <Ionicons name="document-text" size={24} color="#fff" />
                        <Text style={styles.buttonText}>Tugas Baru</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: '#5C6BC0' }]}
                        onPress={() => sendNotification('lecturer')}
                    >
                        <Ionicons name="chatbubble" size={24} color="#fff" />
                        <Text style={styles.buttonText}>Pesan Dosen</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: '#FF3B30' }]}
                        onPress={() => sendNotification('academic')}
                    >
                        <Ionicons name="megaphone" size={24} color="#fff" />
                        <Text style={styles.buttonText}>Pesan Akademik</Text>
                    </TouchableOpacity>
                </View>

                {lastNotification && (
                    <View style={[styles.lastNotification, { backgroundColor: isDark ? '#2C2E43' : '#E8EAF6' }]}>
                        <Text style={[styles.lastNotificationText, { color: textColor }]}>
                            Last sent: {lastNotification}
                        </Text>
                    </View>
                )}

                <View style={[styles.infoBox, { backgroundColor: isDark ? '#2C2E43' : '#E8EAF6' }]}>
                    <Text style={[styles.infoTitle, { color: textColor }]}>
                        How to see notifications:
                    </Text>
                    <Text style={[styles.infoText, { color: subTextColor }]}>
                        • Web: Check top-right corner or browser notification panel{'\n'}
                        • Mobile: Check notification bar{'\n'}
                        • Tap notification to navigate to related screen
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        marginBottom: 20,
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
    card: {
        width: '100%',
        maxWidth: 400,
        padding: 32,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
        alignItems: 'center',
    },
    icon: {
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    description: {
        fontSize: 15,
        marginBottom: 32,
        textAlign: 'center',
        lineHeight: 22,
    },
    buttonContainer: {
        width: '100%',
        gap: 12,
        marginBottom: 24,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    lastNotification: {
        width: '100%',
        padding: 12,
        borderRadius: 8,
        marginBottom: 20,
    },
    lastNotificationText: {
        fontSize: 14,
        textAlign: 'center',
    },
    infoBox: {
        width: '100%',
        padding: 16,
        borderRadius: 12,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 13,
        lineHeight: 20,
    },
});
