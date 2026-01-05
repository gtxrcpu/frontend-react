import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

interface LoadingSpinnerProps {
    message?: string;
}

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';

    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const spinnerColor = isDark ? '#5C6BC0' : '#3F51B5';

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={spinnerColor} />
            {message && (
                <Text style={[styles.message, { color: textColor }]}>{message}</Text>
            )}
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
        marginTop: 12,
        fontSize: 16,
        fontWeight: '500',
    },
});
