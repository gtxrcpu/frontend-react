import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

interface ErrorStateProps {
    message: string;
    onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';

    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';
    const errorColor = '#F5365C';

    return (
        <View style={styles.container}>
            <Ionicons name="alert-circle-outline" size={64} color={errorColor} />
            <Text style={[styles.message, { color: textColor }]}>{message}</Text>
            <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: accentColor }]}
                onPress={onRetry}
            >
                <Ionicons name="refresh" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.retryText}>Coba Lagi</Text>
            </TouchableOpacity>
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
    message: {
        marginTop: 16,
        marginBottom: 24,
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    retryText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
