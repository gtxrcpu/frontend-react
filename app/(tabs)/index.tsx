import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Dimensions,
} from "react-native";
import { useSettings } from "../../context/SettingsContext";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useStudent } from "../../context/StudentContext";
import { useAuth } from "../../context/AuthContext";
import { useTasks } from "../../context/TaskContext";
import { ApiService } from "../../services/api";
import { getNextClass, getCurrentClass, UpcomingClass } from "../../services/calendarService";
import NextClassCard from "../../components/NextClassCard";

const { width } = Dimensions.get("window");

export default function DashboardScreen() {
    const { settings } = useSettings();
    const { studentData } = useStudent();
    const { user } = useAuth();
    const { tasks } = useTasks();
    const router = useRouter();
    const isDark = settings.theme === "dark";

    const [nextClass, setNextClass] = useState<UpcomingClass | null>(null);

    // Get current date
    const currentDate = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    const bgColors: [string, string, ...string[]] = isDark
        ? ["#1A237E", "#0D47A1", "#01579B"]
        : ["#E8EAF6", "#C5CAE9", "#9FA8DA"];

    const cardColor = isDark ? "#1E2139" : "#FFFFFF";
    const textColor = isDark ? "#FFFFFF" : "#1A1A1A";
    const subTextColor = isDark ? "#B0B0C8" : "#666666";
    const primaryColor = isDark ? "#5C6BC0" : "#3F51B5";

    // Menu items
    const menuItems = [
        {
            id: "khs",
            title: "KHS",
            icon: "document-text",
            color: "#11CDEF",
            route: "/khs",
        },
        {
            id: "jadwal",
            title: "Jadwal",
            icon: "calendar",
            color: "#2DCE89",
            route: "/jadwal-calendar",
        },
        {
            id: "tugas",
            title: "Tugas",
            icon: "clipboard",
            color: "#FB6340",
            route: "/tugas",
        },
        {
            id: "presensi",
            title: "Presensi",
            icon: "checkmark-circle",
            color: "#F5365C",
            route: "/presensi",
        },
        {
            id: "pengumuman",
            title: "Pengumuman",
            icon: "megaphone",
            color: "#FFA726",
            route: "/pengumuman",
        },
        {
            id: "akademik",
            title: "Info Akademik",
            icon: "information-circle",
            color: "#8E24AA",
            route: "/info-akademik",
        },
        {
            id: "settings",
            title: "Settings",
            icon: "settings",
            color: "#78909C",
            route: "/settings",
        },
    ];

    const handleMenuPress = (route: string | null) => {
        if (route) {
            router.push(route as any);
        }
    };

    // Fetch schedule and get next class
    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                // Pass user NIM to fetch their schedule
                const schedule = await ApiService.fetchJadwal(user?.nim);
                // Try to get current class first, then next class
                const current = getCurrentClass(schedule);
                const next = current || getNextClass(schedule);
                setNextClass(next);
            } catch (error: any) {
                console.warn('Error fetching schedule:', error?.message || error);
            }
        };

        // Only fetch if user is available
        if (user?.nim) {
            fetchSchedule();
            // Refresh every minute
            const interval = setInterval(fetchSchedule, 60000);
            return () => clearInterval(interval);
        }
    }, [user?.nim]);

    const pendingTasksCount = tasks.filter(t => t.status === 'pending').length;

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Header Section */}
                        <View style={styles.header}>
                            <View style={styles.headerLeft}>
                                <Text style={[styles.greeting, { color: textColor }]}>
                                    Selamat Datang,
                                </Text>
                                <Text style={[styles.studentName, { color: textColor }]}>
                                    {studentData?.nama || 'Student'}
                                </Text>
                                <Text style={[styles.studentInfo, { color: subTextColor }]}>
                                    {studentData?.nim || 'Loading...'} • {studentData?.prodi || ''}
                                </Text>
                            </View>
                            <TouchableOpacity
                                style={styles.headerRight}
                                onPress={() => router.push("/profile")}
                                activeOpacity={0.7}
                            >
                                <Image
                                    source={
                                        studentData?.profilePhotoUri
                                            ? { uri: studentData.profilePhotoUri }
                                            : require("../../assets/images/profile-photo.png")
                                    }
                                    style={styles.profileImage}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Next Class Card */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Kelas Hari Ini
                            </Text>
                            <NextClassCard nextClass={nextClass} isDark={isDark} />
                        </View>

                        {/* Quick Stats */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Ringkasan
                            </Text>
                            <View style={styles.statsContainer}>
                                <View style={[styles.statCard, { backgroundColor: cardColor }]}>
                                    <Ionicons name="document-text" size={24} color="#FFA726" />
                                    <Text style={[styles.statNumber, { color: textColor }]}>
                                        {pendingTasksCount}
                                    </Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>
                                        Tugas Pending
                                    </Text>
                                </View>
                                <View style={[styles.statCard, { backgroundColor: cardColor }]}>
                                    <Ionicons name="calendar" size={24} color="#5C6BC0" />
                                    <Text style={[styles.statNumber, { color: textColor }]}>
                                        {nextClass ? '1' : '0'}
                                    </Text>
                                    <Text style={[styles.statLabel, { color: subTextColor }]}>
                                        Kelas Berikutnya
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Date Info */}
                        <View style={[styles.dateCard, { backgroundColor: cardColor }]}>
                            <Ionicons name="calendar-outline" size={20} color={primaryColor} />
                            <Text style={[styles.dateText, { color: textColor }]}>
                                {currentDate}
                            </Text>
                        </View>

                        {/* Quick Access Menu */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Menu Utama
                            </Text>
                            <View style={styles.menuGrid}>
                                {menuItems.map((item) => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={[styles.menuCard, { backgroundColor: cardColor }]}
                                        onPress={() => handleMenuPress(item.route)}
                                        activeOpacity={0.7}
                                    >
                                        <View
                                            style={[
                                                styles.menuIconContainer,
                                                { backgroundColor: item.color + "20" },
                                            ]}
                                        >
                                            <Ionicons name={item.icon as any} size={28} color={item.color} />
                                        </View>
                                        <Text style={[styles.menuTitle, { color: textColor }]}>
                                            {item.title}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Info Section */}
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: textColor }]}>
                                Informasi
                            </Text>

                            {/* Notification Card */}
                            <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                                <View style={styles.infoHeader}>
                                    <Ionicons name="notifications" size={20} color="#FB6340" />
                                    <Text style={[styles.infoTitle, { color: textColor }]}>
                                        Notifikasi
                                    </Text>
                                </View>
                                <Text style={[styles.infoText, { color: subTextColor }]}>
                                    Belum ada notifikasi baru
                                </Text>
                            </View>

                            {/* Academic Info Card */}
                            <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                                <View style={styles.infoHeader}>
                                    <Ionicons name="school" size={20} color="#2DCE89" />
                                    <Text style={[styles.infoTitle, { color: textColor }]}>
                                        Kalender Akademik
                                    </Text>
                                </View>
                                <Text style={[styles.infoText, { color: subTextColor }]}>
                                    Semester Genap 2024/2025 sedang berlangsung
                                </Text>
                            </View>
                        </View>

                        {/* Footer Spacing */}
                        <View style={{ height: 30 }} />
                    </ScrollView>

                    {/* Floating Action Buttons */}
                    <View style={styles.fabContainer}>
                        <TouchableOpacity
                            style={[styles.fab, styles.fabSecondary, { backgroundColor: '#2DCE89' }]}
                            onPress={() => router.push('/message' as any)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="mail" size={24} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.fab, styles.fabPrimary, { backgroundColor: primaryColor }]}
                            onPress={() => router.push('/tugas' as any)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="add" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>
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
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 10,
        marginBottom: 20,
    },
    headerLeft: {
        flex: 1,
    },
    greeting: {
        fontSize: 16,
        fontWeight: "500",
        marginBottom: 4,
    },
    studentName: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 4,
    },
    studentInfo: {
        fontSize: 14,
        fontWeight: "400",
    },
    headerRight: {},
    profileImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 3,
        borderColor: "#FFFFFF",
    },
    dateCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderRadius: 12,
        marginBottom: 24,
        gap: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    dateText: {
        fontSize: 14,
        fontWeight: "500",
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
    },
    menuGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        justifyContent: "space-between",
    },
    menuCard: {
        width: (width - 52) / 2,
        padding: 16,
        borderRadius: 16,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    menuIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    menuTitle: {
        fontSize: 14,
        fontWeight: "600",
        textAlign: "center",
    },
    infoCard: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    infoHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: "600",
    },
    infoText: {
        fontSize: 14,
        marginTop: 4,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
        flex: 1,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
        textAlign: 'center',
    },
    fabContainer: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        flexDirection: 'column',
        gap: 12,
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabPrimary: {},
    fabSecondary: {},
});
