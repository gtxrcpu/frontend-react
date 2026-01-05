import React, { useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Switch,
    Animated,
    ScrollView,
    Platform,
} from "react-native";
import { useSettings } from "../context/SettingsContext";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { useTasks } from "../context/TaskContext";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
    const { settings, updateSetting, isLoading } = useSettings();
    const { logout } = useAuth();
    const { permissionsGranted, requestPermissions } = useNotifications();
    const { tasks } = useTasks();
    const router = useRouter();

    const isDark = settings.theme === "dark";

    const fadeAnim = useRef(new Animated.Value(1)).current;

    const toggleTheme = (value: boolean) =>
        updateSetting("theme", value ? "dark" : "light");
    const toggleNotif = (value: boolean) => updateSetting("notifications", value);
    const toggleSound = (value: boolean) => updateSetting("sound", value);
    const toggleLoc = (value: boolean) => updateSetting("location", value);

    const bgColors: [string, string, ...string[]] = isDark
        ? ["#1a1a1a", "#000000"]
        : ["#f0f2f5", "#ffffff"];
    const textColor = isDark ? "#fff" : "#000";
    const subTextColor = isDark ? "#8E8E93" : "#666";
    const cardColor = isDark ? "#1C1C1E" : "#fff";
    const iconBg = isDark ? "#2C2C2E" : "#F2F2F7";

    if (isLoading)
        return (
            <View style={styles.loading}>
                <Text>Loading...</Text>
            </View>
        );

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.content}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: textColor }]}>Settings</Text>
                            <TouchableOpacity
                                style={[styles.profileBtn, { backgroundColor: iconBg }]}
                                onPress={() => router.back()}
                            >
                                <Ionicons
                                    name="close"
                                    size={20}
                                    color={isDark ? "#fff" : "#000"}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Appearance Section */}
                        <Text style={styles.sectionTitle}>APPEARANCE</Text>
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.row}>
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: isDark ? "#3A3A3C" : "#E5E5EA" },
                                    ]}
                                >
                                    <Ionicons
                                        name={isDark ? "moon" : "sunny"}
                                        size={22}
                                        color={isDark ? "#FFD60A" : "#FF9500"}
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Dark Mode
                                    </Text>
                                    <Text style={[styles.subLabel, { color: subTextColor }]}>
                                        {isDark ? "On" : "Off"}
                                    </Text>
                                </View>
                                <Switch
                                    value={isDark}
                                    onValueChange={toggleTheme}
                                    trackColor={{ false: "#767577", true: "#34C759" }}
                                    thumbColor={"#fff"}
                                    ios_backgroundColor="#3e3e3e"
                                />
                            </View>
                        </View>

                        {/* General Section */}
                        <Text style={styles.sectionTitle}>GENERAL</Text>
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            {/* Notifications */}
                            <View
                                style={[
                                    styles.row,
                                    styles.borderBottom,
                                    { borderColor: isDark ? "#38383A" : "#E5E5EA" },
                                ]}
                            >
                                <View
                                    style={[styles.iconBox, { backgroundColor: "#FF3B3015" }]}
                                >
                                    <Ionicons name="notifications" size={22} color="#FF3B30" />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Notifications
                                    </Text>
                                </View>
                                <Switch
                                    value={settings.notifications}
                                    onValueChange={toggleNotif}
                                    trackColor={{ false: "#767577", true: "#007AFF" }}
                                    thumbColor={"#fff"}
                                />
                            </View>

                            {/* Sound */}
                            <View
                                style={[
                                    styles.row,
                                    styles.borderBottom,
                                    { borderColor: isDark ? "#38383A" : "#E5E5EA" },
                                ]}
                            >
                                <View
                                    style={[styles.iconBox, { backgroundColor: "#34C75915" }]}
                                >
                                    <Ionicons name="volume-high" size={22} color="#34C759" />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Sounds & Haptics
                                    </Text>
                                </View>
                                <Switch
                                    value={settings.sound}
                                    onValueChange={toggleSound}
                                    trackColor={{ false: "#767577", true: "#34C759" }}
                                    thumbColor={"#fff"}
                                />
                            </View>

                            {/* Location */}
                            <View style={styles.row}>
                                <View
                                    style={[styles.iconBox, { backgroundColor: "#007AFF15" }]}
                                >
                                    <Ionicons name="location" size={22} color="#007AFF" />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Location Access
                                    </Text>
                                </View>
                                <Switch
                                    value={settings.location}
                                    onValueChange={toggleLoc}
                                    trackColor={{ false: "#767577", true: "#007AFF" }}
                                    thumbColor={"#fff"}
                                />
                            </View>
                        </View>

                        {/* Notification Section */}
                        <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <TouchableOpacity
                                style={[
                                    styles.row,
                                    styles.borderBottom,
                                    { borderColor: isDark ? "#38383A" : "#E5E5EA" },
                                ]}
                                onPress={() => router.push('/notification-settings')}
                            >
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: '#5C6BC020' },
                                    ]}
                                >
                                    <Ionicons
                                        name="settings-outline"
                                        size={22}
                                        color="#5C6BC0"
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Notification Settings
                                    </Text>
                                    <Text style={[styles.description, { color: subTextColor }]}>
                                        Manage notification preferences
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.row,
                                    styles.borderBottom,
                                    { borderColor: isDark ? "#38383A" : "#E5E5EA" },
                                ]}
                                onPress={() => router.push('/notification-time-settings' as any)}
                            >
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: '#FFA72620' },
                                    ]}
                                >
                                    <Ionicons
                                        name="time-outline"
                                        size={22}
                                        color="#FFA726"
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Notification Time
                                    </Text>
                                    <Text style={[styles.description, { color: subTextColor }]}>
                                        Set daily notification schedule
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                            </TouchableOpacity>

                            <View
                                style={[
                                    styles.row,
                                    styles.borderBottom,
                                    { borderColor: isDark ? "#38383A" : "#E5E5EA" },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: '#007AFF20' },
                                    ]}
                                >
                                    <Ionicons
                                        name="notifications-outline"
                                        size={22}
                                        color="#007AFF"
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Enable Notifications
                                    </Text>
                                    <Text style={[styles.description, { color: subTextColor }]}>
                                        {permissionsGranted ? 'Permission granted' : 'Permission required'}
                                    </Text>
                                </View>
                                <Switch
                                    value={settings.notifications}
                                    onValueChange={toggleNotif}
                                    trackColor={{ false: "#767577", true: "#007AFF" }}
                                    thumbColor={"#fff"}
                                />
                            </View>

                            <TouchableOpacity
                                style={styles.row}
                                onPress={() => router.push('/notification-demo')}
                            >
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: '#2DCE8920' },
                                    ]}
                                >
                                    <Ionicons
                                        name="rocket-outline"
                                        size={22}
                                        color="#2DCE89"
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Test Notification Demo
                                    </Text>
                                    <Text style={[styles.description, { color: subTextColor }]}>
                                        Try different notification types
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                            </TouchableOpacity>
                        </View>

                        {/* Logout Section */}
                        <Text style={styles.sectionTitle}>ACCOUNT</Text>
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <TouchableOpacity
                                style={styles.row}
                                onPress={async () => {
                                    await logout();
                                    router.replace('/login');
                                }}
                            >
                                <View
                                    style={[
                                        styles.iconBox,
                                        { backgroundColor: '#FF3B3020' },
                                    ]}
                                >
                                    <Ionicons
                                        name="log-out-outline"
                                        size={22}
                                        color="#FF3B30"
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: '#FF3B30' }]}>
                                        Logout
                                    </Text>
                                </View>
                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color={subTextColor}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Storage Info (Demo of Async Storage Reading) */}
                        <Text style={styles.sectionTitle}>DATA & STORAGE</Text>
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.row}>
                                <View style={styles.rowText}>
                                    <Text style={[styles.label, { color: textColor }]}>
                                        Persisted Data
                                    </Text>
                                    <Text
                                        style={[
                                            styles.subLabel,
                                            { color: subTextColor, fontSize: 13, marginTop: 4 },
                                        ]}
                                    >
                                        {JSON.stringify(settings)}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.resetButton}
                            onPress={() => {
                                updateSetting("theme", "system");
                                updateSetting("notifications", true);
                            }}
                        >
                            <Text style={styles.resetText}>Reset All Settings</Text>
                        </TouchableOpacity>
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
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    loading: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: 20,
    },
    title: {
        fontSize: 34,
        fontWeight: "bold",
    },
    profileBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: "700",
        color: "#999",
        marginTop: 30,
        marginBottom: 12,
        marginLeft: 4,
        textTransform: "uppercase",
    },
    sectionSubtitle: {
        fontSize: 12,
        fontWeight: "600",
        marginTop: 16,
        marginBottom: 12,
        marginLeft: 4,
    },
    divider: {
        height: 1,
        marginVertical: 12,
    },
    card: {
        borderRadius: 12,
        overflow: "hidden",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        justifyContent: "space-between",
    },
    borderBottom: {
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    iconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    rowText: {
        flex: 1,
        justifyContent: "center",
    },
    label: {
        fontSize: 17,
        fontWeight: "400",
    },
    subLabel: {
        fontSize: 15,
        marginTop: 2,
    },
    description: {
        fontSize: 13,
        marginTop: 2,
    },
    resetButton: {
        marginTop: 30,
        alignItems: "center",
        padding: 15,
    },
    resetText: {
        color: "#FF3B30",
        fontSize: 17,
        fontWeight: "500",
    },
});
