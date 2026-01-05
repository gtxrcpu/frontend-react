import React from "react";
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../../context/SettingsContext";
import { useStudent } from "../../context/StudentContext";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import PhotoPicker from "../../components/PhotoPicker";

const { width } = Dimensions.get("window");

export default function ProfileTab() {
    const { settings } = useSettings();
    const { studentData, isLoading, updateProfilePhoto } = useStudent();
    const { logout } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === "dark";

    const [photoPickerVisible, setPhotoPickerVisible] = React.useState(false);

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Text>Loading...</Text>
            </View>
        );
    }

    if (!studentData) {
        return (
            <View style={styles.container}>
                <Text>Please log in to view profile</Text>
            </View>
        );
    }

    const bgColors: [string, string, ...string[]] = isDark
        ? ["#0A0E27", "#1A1F3A", "#0A0E27"]
        : ["#E8EAF6", "#F3E5F5", "#E1F5FE"];

    const cardColor = isDark ? "#1E2139" : "#FFFFFF";
    const textColor = isDark ? "#FFFFFF" : "#1A1A1A";
    const subTextColor = isDark ? "#A0A0BB" : "#666666";
    const accentColor = isDark ? "#667EEA" : "#5E72E4";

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
                            <Text style={[styles.headerTitle, { color: textColor }]}>
                                Profil Mahasiswa
                            </Text>
                            <View style={styles.headerSubtitle}>
                                <Ionicons
                                    name="school"
                                    size={16}
                                    color={accentColor}
                                    style={styles.headerIcon}
                                />
                                <Text style={[styles.headerSubtitleText, { color: subTextColor }]}>
                                    SIAKAD Mobile
                                </Text>
                            </View>
                        </View>

                        {/* Profile Photo Section */}
                        <View style={styles.photoSection}>
                            <TouchableOpacity
                                style={[styles.photoContainer, { borderColor: accentColor }]}
                                onPress={() => setPhotoPickerVisible(true)}
                            >
                                <Image
                                    source={
                                        studentData.profilePhotoUri
                                            ? { uri: studentData.profilePhotoUri }
                                            : require("../../assets/images/profile-photo.png")
                                    }
                                    style={styles.profilePhoto}
                                    resizeMode="cover"
                                />
                                <View style={[styles.cameraOverlay, { backgroundColor: accentColor }]}>
                                    <Ionicons name="camera" size={20} color="#fff" />
                                </View>
                            </TouchableOpacity>

                            {/* Change Password Button */}
                            <TouchableOpacity
                                style={[styles.editButton, { backgroundColor: cardColor, borderColor: accentColor, borderWidth: 1 }]}
                                onPress={() => router.push('/change-password')}
                            >
                                <Ionicons name="lock-closed-outline" size={20} color={accentColor} />
                                <Text style={[styles.editButtonText, { color: accentColor }]}>
                                    Ubah Password
                                </Text>
                            </TouchableOpacity>

                            <Text style={[styles.studentName, { color: textColor }]}>
                                {studentData.nama}
                            </Text>
                            <Text style={[styles.nim, { color: accentColor }]}>
                                NIM: {studentData.nim}
                            </Text>
                            <TouchableOpacity
                                style={[styles.editButton, { backgroundColor: accentColor }]}
                                onPress={() => router.push("/edit-profile")}
                            >
                                <Ionicons name="create-outline" size={18} color="#fff" />
                                <Text style={styles.editButtonText}>Edit Profil</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.logoutButton, { backgroundColor: '#FF3B30' }]}
                                onPress={async () => {
                                    await logout();
                                    router.replace('/login');
                                }}
                            >
                                <Ionicons name="log-out-outline" size={18} color="#fff" />
                                <Text style={styles.logoutButtonText}>Logout</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Biodata Cards */}
                        <View style={styles.biodataContainer}>
                            {/* Academic Info Card */}
                            <View style={[styles.card, { backgroundColor: cardColor }]}>
                                <View style={styles.cardHeader}>
                                    <Ionicons name="book" size={20} color={accentColor} />
                                    <Text style={[styles.cardTitle, { color: textColor }]}>
                                        Informasi Akademik
                                    </Text>
                                </View>
                                <View style={styles.cardContent}>
                                    <InfoRow
                                        label="Program Studi"
                                        value={studentData.prodi}
                                        textColor={textColor}
                                        subTextColor={subTextColor}
                                    />
                                    <InfoRow
                                        label="Fakultas"
                                        value={studentData.fakultas}
                                        textColor={textColor}
                                        subTextColor={subTextColor}
                                    />
                                    <InfoRow
                                        label="Angkatan"
                                        value={studentData.angkatan}
                                        textColor={textColor}
                                        subTextColor={subTextColor}
                                        noBorder
                                    />
                                </View>
                            </View>

                            {/* Contact Info Card */}
                            <View style={[styles.card, { backgroundColor: cardColor }]}>
                                <View style={styles.cardHeader}>
                                    <Ionicons name="mail" size={20} color={accentColor} />
                                    <Text style={[styles.cardTitle, { color: textColor }]}>
                                        Informasi Kontak
                                    </Text>
                                </View>
                                <View style={styles.cardContent}>
                                    <InfoRow
                                        label="Email"
                                        value={studentData.email}
                                        textColor={textColor}
                                        subTextColor={subTextColor}
                                    />
                                    <InfoRow
                                        label="Telepon"
                                        value={studentData.telepon}
                                        textColor={textColor}
                                        subTextColor={subTextColor}
                                        noBorder
                                    />
                                </View>
                            </View>

                            {/* Address Card */}
                            <View style={[styles.card, { backgroundColor: cardColor }]}>
                                <View style={styles.cardHeader}>
                                    <Ionicons name="location" size={20} color={accentColor} />
                                    <Text style={[styles.cardTitle, { color: textColor }]}>
                                        Alamat
                                    </Text>
                                </View>
                                <View style={styles.cardContent}>
                                    <Text style={[styles.addressText, { color: textColor }]}>
                                        {studentData.alamat}
                                    </Text>
                                </View>
                            </View>

                            {/* Interests Card */}
                            <View style={[styles.card, { backgroundColor: cardColor }]}>
                                <View style={styles.cardHeader}>
                                    <Ionicons name="star" size={20} color={accentColor} />
                                    <Text style={[styles.cardTitle, { color: textColor }]}>
                                        Minat & Hobi
                                    </Text>
                                </View>
                                <View style={styles.cardContent}>
                                    <View style={styles.interestsContainer}>
                                        {studentData.interests.programming && (
                                            <View style={[styles.interestBadge, { backgroundColor: accentColor + "20" }]}>
                                                <Text style={[styles.interestText, { color: accentColor }]}>Programming</Text>
                                            </View>
                                        )}
                                        {studentData.interests.design && (
                                            <View style={[styles.interestBadge, { backgroundColor: accentColor + "20" }]}>
                                                <Text style={[styles.interestText, { color: accentColor }]}>Design</Text>
                                            </View>
                                        )}
                                        {studentData.interests.olahraga && (
                                            <View style={[styles.interestBadge, { backgroundColor: accentColor + "20" }]}>
                                                <Text style={[styles.interestText, { color: accentColor }]}>Olahraga</Text>
                                            </View>
                                        )}
                                        {studentData.interests.musik && (
                                            <View style={[styles.interestBadge, { backgroundColor: accentColor + "20" }]}>
                                                <Text style={[styles.interestText, { color: accentColor }]}>Musik</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        </View>
                    </ScrollView>

                    {/* Photo Picker Modal */}
                    <PhotoPicker
                        visible={photoPickerVisible}
                        onClose={() => setPhotoPickerVisible(false)}
                        onImageSelected={async (uri) => {
                            await updateProfilePhoto(uri);
                        }}
                    />
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

// Reusable InfoRow Component
interface InfoRowProps {
    label: string;
    value: string;
    textColor: string;
    subTextColor: string;
    noBorder?: boolean;
}

function InfoRow({ label, value, textColor, subTextColor, noBorder }: InfoRowProps) {
    return (
        <View style={[styles.infoRow, noBorder && styles.noBorder]}>
            <Text style={[styles.infoLabel, { color: subTextColor }]}>{label}</Text>
            <Text style={[styles.infoValue, { color: textColor }]}>{value}</Text>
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
        paddingBottom: 30,
    },
    header: {
        marginTop: 10,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: "bold",
        marginBottom: 4,
    },
    headerSubtitle: {
        flexDirection: "row",
        alignItems: "center",
    },
    headerIcon: {
        marginRight: 6,
    },
    headerSubtitleText: {
        fontSize: 14,
        fontWeight: "500",
    },
    photoSection: {
        alignItems: "center",
        marginBottom: 30,
    },
    photoContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 4,
        padding: 4,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    profilePhoto: {
        width: "100%",
        height: "100%",
        borderRadius: 66,
    },
    cameraOverlay: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 3,
        borderColor: "#fff",
    },
    studentName: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 6,
        textAlign: "center",
    },
    nim: {
        fontSize: 16,
        fontWeight: "600",
    },
    biodataContainer: {
        gap: 16,
    },
    card: {
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        paddingBottom: 12,
        gap: 10,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "600",
    },
    cardContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    infoRow: {
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#E0E0E0",
    },
    noBorder: {
        borderBottomWidth: 0,
    },
    infoLabel: {
        fontSize: 13,
        fontWeight: "500",
        marginBottom: 4,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: "400",
        lineHeight: 22,
    },
    addressText: {
        fontSize: 16,
        lineHeight: 24,
        paddingVertical: 4,
    },
    editButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
        marginTop: 16,
    },
    editButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
        marginTop: 12,
    },
    logoutButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    interestsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    interestBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    interestText: {
        fontSize: 14,
        fontWeight: "500",
    },
});
