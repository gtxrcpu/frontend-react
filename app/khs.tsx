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
import { useStudent } from '../context/StudentContext';
import { useRouter } from 'expo-router';
import { getKHSData, subscribeToKHSData, Course } from '../services/firebaseService';
import { calculateGPA, getGradeColor, mockKHSData } from '../services/mockData';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

export default function KHSScreen() {
    const { settings } = useSettings();
    const { studentData } = useStudent();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const fetchData = async () => {
        if (!studentData?.nim) {
            setError('Data mahasiswa tidak tersedia');
            setLoading(false);
            return;
        }
        
        try {
            setError(null);
            const data = await getKHSData(studentData.nim, '2024-1');
            setCourses(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Use subscription only to avoid race conditions with fetchData
    useEffect(() => {
        if (!studentData?.nim) {
            setLoading(false);
            return;
        }

        console.log(`Setting up KHS listener for NIM: ${studentData.nim}`);

        let isMounted = true;
        setLoading(true);

        // Shorter timeout for development (2 seconds)
        const timeoutId = setTimeout(() => {
            if (isMounted) {
                console.log('KHS Loading timeout reached - using mock data');
                // Use mock data as fallback when Firebase is not available
                const mappedMockData = mockKHSData.map(course => ({
                    ...course,
                    mutu: course.score,
                }));
                setCourses(mappedMockData);
                setLoading(false);
            }
        }, 2000); // 2s timeout for faster UX

        const unsubscribe = subscribeToKHSData(studentData.nim, '2024-1', (data) => {
            if (isMounted) {
                console.log(`KHS Data received: ${data.length} records`);
                if (data.length > 0) {
                    // Use Firebase data if available
                    setCourses(data);
                } else {
                    // Use mock data if Firebase returns empty
                    console.log('Firebase returned empty, using mock data');
                    const mappedMockData = mockKHSData.map(course => ({
                        ...course,
                        mutu: course.score,
                    }));
                    setCourses(mappedMockData);
                }
                setLoading(false);
                clearTimeout(timeoutId);
            }
        });

        return () => {
            isMounted = false;
            unsubscribe();
            clearTimeout(timeoutId);
        };
    }, [studentData?.nim]);

    // Manual refresh
    const onRefresh = async () => {
        if (!studentData?.nim) {
            setError('Data mahasiswa tidak tersedia');
            setRefreshing(false);
            return;
        }
        
        setRefreshing(true);
        try {
            const data = await getKHSData(studentData.nim, '2024-1');
            setCourses(data);
        } catch (err) {
            setError('Gagal memuat ulang data');
        } finally {
            setRefreshing(false);
        }
    };



    const handleRetry = () => {
        setLoading(true);
        fetchData();
    };

    const mappedCourses = courses.map(c => ({
        ...c,
        score: c.mutu || (c as any).score || 0, // Map 'mutu' from Firebase or 'score' from mock data
        semester: 1 // Default to 1 or parse from logic
    }));

    const gpa = calculateGPA(mappedCourses);
    const totalSKS = courses.reduce((sum, course) => sum + course.sks, 0);

    if (loading) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={bgColors} style={styles.gradient}>
                    <SafeAreaView style={styles.safeArea}>
                        <LoadingSpinner message="Memuat data KHS..." />
                    </SafeAreaView>
                </LinearGradient>
            </View>
        );
    }

    // No need for empty state - we always have mock data as fallback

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
                                Kartu Hasil Studi
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                Semester 1 • 2024/2025
                            </Text>
                        </View>

                        {/* GPA Card */}
                        <View style={[styles.gpaCard, { backgroundColor: cardColor }]}>
                            <View style={styles.gpaRow}>
                                <View style={styles.gpaItem}>
                                    <Text style={[styles.gpaLabel, { color: subTextColor }]}>
                                        IPK
                                    </Text>
                                    <Text style={[styles.gpaValue, { color: accentColor }]}>
                                        {gpa.toFixed(2)}
                                    </Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.gpaItem}>
                                    <Text style={[styles.gpaLabel, { color: subTextColor }]}>
                                        Total SKS
                                    </Text>
                                    <Text style={[styles.gpaValue, { color: textColor }]}>
                                        {totalSKS}
                                    </Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.gpaItem}>
                                    <Text style={[styles.gpaLabel, { color: subTextColor }]}>
                                        Mata Kuliah
                                    </Text>
                                    <Text style={[styles.gpaValue, { color: textColor }]}>
                                        {courses.length}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Courses List */}
                        <Text style={[styles.sectionTitle, { color: textColor }]}>
                            Daftar Mata Kuliah
                        </Text>

                        {courses.map((course, index) => (
                            <View
                                key={course.id}
                                style={[
                                    styles.courseCard,
                                    { backgroundColor: cardColor },
                                    index === courses.length - 1 && { marginBottom: 0 },
                                ]}
                            >
                                <View style={styles.courseHeader}>
                                    <View style={styles.courseInfo}>
                                        <Text style={[styles.courseName, { color: textColor }]}>
                                            {course.nama}
                                        </Text>
                                        <Text style={[styles.courseCode, { color: subTextColor }]}>
                                            {course.kode} • {course.sks} SKS
                                        </Text>
                                    </View>
                                    <View
                                        style={[
                                            styles.gradeBadge,
                                            { backgroundColor: getGradeColor(course.nilai) + '20' },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.gradeText,
                                                { color: getGradeColor(course.nilai) },
                                            ]}
                                        >
                                            {course.nilai}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        ))}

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
    gpaCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    gpaRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    gpaItem: {
        alignItems: 'center',
        flex: 1,
    },
    gpaLabel: {
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    gpaValue: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: '#E0E0E0',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    courseCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    courseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    courseInfo: {
        flex: 1,
    },
    courseName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    courseCode: {
        fontSize: 14,
        fontWeight: '400',
    },
    gradeBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    gradeText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
