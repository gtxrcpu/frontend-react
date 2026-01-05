import React from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Linking,
    TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../../context/SettingsContext";

export default function AboutTab() {
    const { settings } = useSettings();
    const isDark = settings.theme === "dark";

    const bgColors: [string, string, ...string[]] = isDark
        ? ["#1A237E", "#0D47A1", "#01579B"]
        : ["#E8EAF6", "#C5CAE9", "#9FA8DA"];

    const cardColor = isDark ? "#1E2139" : "#FFFFFF";
    const textColor = isDark ? "#FFFFFF" : "#1A1A1A";
    const subTextColor = isDark ? "#B0B0C8" : "#666666";
    const accentColor = isDark ? "#5C6BC0" : "#3F51B5";

    const openLink = (url: string) => {
        Linking.openURL(url);
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: textColor }]}>
                                Tentang Aplikasi
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                SIAKAD Mahasiswa Mobile
                            </Text>
                        </View>

                        {/* App Icon */}
                        <View style={styles.iconSection}>
                            <View style={[styles.iconContainer, { backgroundColor: accentColor }]}>
                                <Ionicons name="school" size={60} color="#FFFFFF" />
                            </View>
                            <Text style={[styles.appName, { color: textColor }]}>
                                SIAKAD Mobile
                            </Text>
                            <Text style={[styles.version, { color: subTextColor }]}>
                                Versi 1.0.0
                            </Text>
                        </View>

                        {/* Description Card */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.cardHeader}>
                                <Ionicons name="information-circle" size={24} color={accentColor} />
                                <Text style={[styles.cardTitle, { color: textColor }]}>
                                    Tentang Aplikasi
                                </Text>
                            </View>
                            <Text style={[styles.description, { color: subTextColor }]}>
                                SIAKAD Mobile adalah aplikasi sistem informasi akademik yang
                                dirancang untuk memudahkan mahasiswa dalam mengakses informasi
                                akademik seperti profil, KHS, jadwal kuliah, tugas, presensi, dan
                                pengumuman akademik.
                            </Text>
                        </View>

                        {/* Features Card */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.cardHeader}>
                                <Ionicons name="star" size={24} color="#FFA726" />
                                <Text style={[styles.cardTitle, { color: textColor }]}>
                                    Fitur Utama
                                </Text>
                            </View>
                            <View style={styles.featureList}>
                                <FeatureItem
                                    icon="person"
                                    text="Manajemen Profil Mahasiswa"
                                    textColor={textColor}
                                />
                                <FeatureItem
                                    icon="document-text"
                                    text="Kartu Hasil Studi (KHS)"
                                    textColor={textColor}
                                />
                                <FeatureItem
                                    icon="calendar"
                                    text="Jadwal Kuliah"
                                    textColor={textColor}
                                />
                                <FeatureItem
                                    icon="clipboard"
                                    text="Manajemen Tugas"
                                    textColor={textColor}
                                />
                                <FeatureItem
                                    icon="checkmark-circle"
                                    text="Presensi Kuliah"
                                    textColor={textColor}
                                />
                                <FeatureItem
                                    icon="notifications"
                                    text="Notifikasi & Pengumuman"
                                    textColor={textColor}
                                />
                            </View>
                        </View>

                        {/* Developer Info Card */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.cardHeader}>
                                <Ionicons name="code-slash" size={24} color="#2DCE89" />
                                <Text style={[styles.cardTitle, { color: textColor }]}>
                                    Pengembang
                                </Text>
                            </View>
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                Dikembangkan sebagai bagian dari pembelajaran React Native untuk
                                sistem SIAKAD Mahasiswa.
                            </Text>
                            <Text style={[styles.infoText, { color: subTextColor, marginTop: 12 }]}>
                                © 2024 SIAKAD Mobile. All rights reserved.
                            </Text>
                        </View>

                        {/* Contact Card */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.cardHeader}>
                                <Ionicons name="mail" size={24} color="#5E72E4" />
                                <Text style={[styles.cardTitle, { color: textColor }]}>
                                    Kontak & Dukungan
                                </Text>
                            </View>
                            <TouchableOpacity
                                style={styles.contactItem}
                                onPress={() => openLink("mailto:support@siakad.ac.id")}
                            >
                                <Ionicons name="mail-outline" size={20} color={accentColor} />
                                <Text style={[styles.contactText, { color: textColor }]}>
                                    support@siakad.ac.id
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.contactItem}
                                onPress={() => openLink("https://siakad.ac.id")}
                            >
                                <Ionicons name="globe-outline" size={20} color={accentColor} />
                                <Text style={[styles.contactText, { color: textColor }]}>
                                    www.siakad.ac.id
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Footer Spacing */}
                        <View style={{ height: 30 }} />
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

// Feature Item Component
interface FeatureItemProps {
    icon: string;
    text: string;
    textColor: string;
}

function FeatureItem({ icon, text, textColor }: FeatureItemProps) {
    return (
        <View style={styles.featureItem}>
            <Ionicons name={icon as any} size={18} color="#5C6BC0" />
            <Text style={[styles.featureText, { color: textColor }]}>{text}</Text>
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
        fontWeight: "bold",
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: "500",
    },
    iconSection: {
        alignItems: "center",
        marginBottom: 30,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    appName: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 4,
    },
    version: {
        fontSize: 14,
        fontWeight: "500",
    },
    card: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "600",
    },
    description: {
        fontSize: 15,
        lineHeight: 24,
    },
    featureList: {
        gap: 12,
    },
    featureItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    featureText: {
        fontSize: 15,
        fontWeight: "400",
        flex: 1,
    },
    infoText: {
        fontSize: 14,
        lineHeight: 22,
    },
    contactItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
    },
    contactText: {
        fontSize: 15,
        fontWeight: "400",
    },
});
