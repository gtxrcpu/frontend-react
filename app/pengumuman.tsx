import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRouter } from 'expo-router';
import { ApiService } from '../services/api';
import { Announcement } from '../services/mockData';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

export default function PengumumanScreen() {
    const { settings } = useSettings();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const fetchData = async () => {
        try {
            setError(null);
            const data = await ApiService.fetchPengumuman();
            setAnnouncements(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleRetry = () => {
        setLoading(true);
        fetchData();
    };

    const getCategoryColor = (category: string): string => {
        switch (category.toLowerCase()) {
            case 'akademik':
                return '#2DCE89';
            case 'event':
                return '#5E72E4';
            case 'beasiswa':
                return '#FFA726';
            default:
                return '#11CDEF';
        }
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <LoadingSpinner message="Memuat pengumuman..." />
                    </SafeAreaView>
                </LinearGradient>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <ErrorState message={error} onRetry={handleRetry} />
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
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                        }
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: textColor }]}>
                                Pengumuman
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                {announcements.length} pengumuman tersedia
                            </Text>
                        </View>

                        {/* Announcements List */}
                        {announcements.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="megaphone-outline" size={64} color={subTextColor} />
                                <Text style={[styles.emptyText, { color: subTextColor }]}>
                                    Belum ada pengumuman
                                </Text>
                            </View>
                        ) : (
                            announcements.map((item) => {
                                const isExpanded = selectedId === item.id;
                                const categoryColor = getCategoryColor(item.kategori);

                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={[styles.announcementCard, { backgroundColor: cardColor }]}
                                        onPress={() => setSelectedId(isExpanded ? null : item.id)}
                                        activeOpacity={0.7}
                                    >
                                        {/* Header */}
                                        <View style={styles.cardHeader}>
                                            <View
                                                style={[
                                                    styles.categoryBadge,
                                                    { backgroundColor: categoryColor + '20' },
                                                ]}
                                            >
                                                <Text style={[styles.categoryText, { color: categoryColor }]}>
                                                    {item.kategori}
                                                </Text>
                                            </View>
                                            <View style={styles.dateContainer}>
                                                <Ionicons name="calendar-outline" size={14} color={subTextColor} />
                                                <Text style={[styles.dateText, { color: subTextColor }]}>
                                                    {formatDate(item.tanggal)}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Title */}
                                        <Text style={[styles.announcementTitle, { color: textColor }]}>
                                            {item.judul}
                                        </Text>

                                        {/* Preview or Full Content */}
                                        <Text
                                            style={[styles.announcementText, { color: subTextColor }]}
                                            numberOfLines={isExpanded ? undefined : 2}
                                        >
                                            {isExpanded ? item.konten : item.preview}
                                        </Text>

                                        {/* Expand/Collapse Indicator */}
                                        <View style={styles.expandIndicator}>
                                            <Text style={[styles.expandText, { color: accentColor }]}>
                                                {isExpanded ? 'Tutup' : 'Baca Selengkapnya'}
                                            </Text>
                                            <Ionicons
                                                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                                size={16}
                                                color={accentColor}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}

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
    scrollContent: {
        paddingHorizontal: 20,
    },
    header: {
        marginTop: 10,
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '500',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        marginTop: 16,
    },
    announcementCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dateText: {
        fontSize: 12,
    },
    announcementTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
    },
    announcementText: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 12,
    },
    expandIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    expandText: {
        fontSize: 14,
        fontWeight: '500',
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
});
