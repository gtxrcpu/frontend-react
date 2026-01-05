import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRouter } from 'expo-router';
import { mockPengumumanData, Announcement } from '../services/mockData';

export default function InfoAkademikScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    // Filter for Academic only
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [refreshing, setRefreshing] = useState(false);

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

    const loadData = () => {
        // Simple filter for demo
        const academicData = mockPengumumanData.filter(
            item => item.kategori === 'Akademik' || item.kategori === 'Beasiswa'
        );
        setAnnouncements(academicData);
    };

    const onRefresh = () => {
        setRefreshing(true);
        // Simulate delay
        setTimeout(() => {
            loadData();
            setRefreshing(false);
        }, 1000);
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
                        <Text style={[styles.title, { color: textColor }]}>Info Akademik</Text>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.content}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                    >
                        {/* Quick Actions / Important Info */}
                        <View style={[styles.highlightCard, { backgroundColor: accentColor }]}>
                            <View style={styles.highlightContent}>
                                <Ionicons name="calendar-outline" size={32} color="#FFF" />
                                <View style={styles.highlightTextContainer}>
                                    <Text style={styles.highlightTitle}>Kalender Akademik</Text>
                                    <Text style={styles.highlightSubtitle}>Minggu ke-12 Perkuliahan</Text>
                                    <Text style={styles.highlightDate}>Semester Ganjil 2024/2025</Text>
                                </View>
                            </View>
                        </View>

                        <Text style={[styles.sectionTitle, { color: textColor }]}>Pengumuman Terbaru</Text>

                        {announcements.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={[styles.card, { backgroundColor: cardColor }]}
                                onPress={() => { }} // Could navigate to detail
                            >
                                <View style={styles.cardHeader}>
                                    <View style={[styles.badge, { backgroundColor: item.kategori === 'Beasiswa' ? '#4CAF50' : '#2196F3' }]}>
                                        <Text style={styles.badgeText}>{item.kategori}</Text>
                                    </View>
                                    <Text style={[styles.date, { color: subTextColor }]}>{item.tanggal}</Text>
                                </View>
                                <Text style={[styles.cardTitle, { color: textColor }]}>{item.judul}</Text>
                                <Text style={[styles.cardPreview, { color: subTextColor }]} numberOfLines={2}>
                                    {item.preview}
                                </Text>
                            </TouchableOpacity>
                        ))}

                        {announcements.length === 0 && (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="information-circle-outline" size={48} color={subTextColor} />
                                <Text style={[styles.emptyText, { color: subTextColor }]}>
                                    Tidak ada info akademik terbaru
                                </Text>
                            </View>
                        )}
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
    highlightCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    highlightContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    highlightTextContainer: {
        marginLeft: 16,
    },
    highlightTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    highlightSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
        fontWeight: '600',
    },
    highlightDate: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    card: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
    },
    date: {
        fontSize: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    cardPreview: {
        fontSize: 14,
        lineHeight: 20,
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 14,
    },
});
