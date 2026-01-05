import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { UpcomingClass, formatTimeUntil, isClassNow } from '../services/calendarService';

interface NextClassCardProps {
    nextClass: UpcomingClass | null;
    isDark: boolean;
}

export default function NextClassCard({ nextClass, isDark }: NextClassCardProps) {
    const router = useRouter();
    const [timeUntil, setTimeUntil] = useState('');

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    useEffect(() => {
        if (!nextClass) return;

        const updateTime = () => {
            const now = new Date();
            const minutes = Math.floor((nextClass.startTime.getTime() - now.getTime()) / 60000);
            setTimeUntil(formatTimeUntil(minutes));
        };

        updateTime();
        const interval = setInterval(updateTime, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [nextClass]);

    if (!nextClass) {
        return (
            <View style={[styles.card, { backgroundColor: cardColor }]}>
                <View style={styles.emptyState}>
                    <Ionicons name="calendar-outline" size={48} color={subTextColor} />
                    <Text style={[styles.emptyText, { color: subTextColor }]}>
                        Tidak ada kelas hari ini
                    </Text>
                </View>
            </View>
        );
    }

    const isNow = isClassNow(nextClass);

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: cardColor }]}
            onPress={() => router.push('/jadwal')}
            activeOpacity={0.7}
        >
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={[styles.iconContainer, { backgroundColor: isNow ? '#2DCE89' : accentColor }]}>
                        <Ionicons name="time" size={20} color="#fff" />
                    </View>
                    <View>
                        <Text style={[styles.label, { color: subTextColor }]}>
                            {isNow ? 'Kelas Sekarang' : 'Kelas Selanjutnya'}
                        </Text>
                        <Text style={[styles.timeUntilText, { color: isNow ? '#2DCE89' : accentColor }]}>
                            {timeUntil}
                        </Text>
                    </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
            </View>

            <View style={styles.classInfo}>
                <View style={styles.classNameRow}>
                    <Text style={[styles.className, { color: textColor }]} numberOfLines={1}>
                        {nextClass.nama}
                    </Text>
                    {nextClass.kelasType && (
                        <View
                            style={[
                                styles.kelasTypeBadge,
                                {
                                    backgroundColor:
                                        nextClass.kelasType === 'R' ? '#3F51B5' : '#FF9500',
                                },
                            ]}
                        >
                            <Text style={styles.kelasTypeBadgeText}>{nextClass.kelasType}</Text>
                        </View>
                    )}
                </View>
                <Text style={[styles.classCode, { color: subTextColor }]}>
                    {nextClass.kode}
                </Text>
            </View>

            <View style={styles.details}>
                <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={16} color={subTextColor} />
                    <Text style={[styles.detailText, { color: subTextColor }]}>
                        {nextClass.waktu}
                    </Text>
                </View>
                <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={16} color={subTextColor} />
                    <Text style={[styles.detailText, { color: subTextColor }]}>
                        {nextClass.ruang}
                    </Text>
                </View>
                <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color={subTextColor} />
                    <Text style={[styles.detailText, { color: subTextColor }]} numberOfLines={1}>
                        {nextClass.dosen}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    emptyText: {
        fontSize: 14,
        marginTop: 12,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    timeUntilText: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
    classInfo: {
        marginBottom: 12,
    },
    classNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    className: {
        fontSize: 18,
        fontWeight: '600',
        flex: 1,
    },
    kelasTypeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        minWidth: 40,
        alignItems: 'center',
    },
    kelasTypeBadgeText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    classCode: {
        fontSize: 14,
    },
    details: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detailText: {
        fontSize: 14,
        flex: 1,
    },
});
