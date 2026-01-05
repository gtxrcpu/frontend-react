import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { initializeSampleKHSData } from '../services/firebaseService';
import { useStudent } from '../context/StudentContext';
import { useSettings } from '../context/SettingsContext';

export default function FirebaseInitScreen() {
    const { studentData } = useStudent();
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';
    const [loading, setLoading] = useState(false);

    const handleInitialize = async () => {
        if (!studentData) {
            Alert.alert('Error', 'Student data not loaded yet. Please wait.', [{ text: 'OK' }]);
            return;
        }

        setLoading(true);
        try {
            await initializeSampleKHSData(studentData.nim);
            Alert.alert(
                'Success!',
                'Sample KHS data has been added to Firebase Firestore!',
                [{ text: 'OK' }]
            );
        } catch (error) {
            Alert.alert(
                'Error',
                error instanceof Error ? error.message : 'Failed to initialize data',
                [{ text: 'OK' }]
            );
        } finally {
            setLoading(false);
        }
    };

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';

    return (
        <View style={[styles.container, { backgroundColor: isDark ? '#0A0E27' : '#F5F5F5' }]}>
            <View style={[styles.card, { backgroundColor: cardColor }]}>
                <Text style={[styles.title, { color: textColor }]}>
                    Firebase Setup Helper
                </Text>
                <Text style={[styles.description, { color: subTextColor }]}>
                    This will add sample KHS data to your Firebase Firestore for NIM: {studentData?.nim || 'Loading...'}
                </Text>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleInitialize}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Adding Data...' : 'Initialize Sample KHS Data'}
                    </Text>
                </TouchableOpacity>

                <View style={[styles.infoBox, { backgroundColor: isDark ? '#2C2E43' : '#E8EAF6' }]}>
                    <Text style={[styles.infoTitle, { color: textColor }]}>
                        What this does:
                    </Text>
                    <Text style={[styles.infoText, { color: subTextColor }]}>
                        • Creates Firestore collection structure{'\n'}
                        • Adds 5 sample courses{'\n'}
                        • Sets up semester 2024-1{'\n'}
                        • Ready for real-time sync
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    card: {
        width: '100%',
        maxWidth: 400,
        padding: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        marginBottom: 24,
        textAlign: 'center',
        lineHeight: 20,
    },
    button: {
        backgroundColor: '#5C6BC0',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 20,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    infoBox: {
        padding: 16,
        borderRadius: 12,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        lineHeight: 22,
    },
});
