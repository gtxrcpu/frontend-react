import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import * as authApi from '../services/authApi';

export default function ChangePasswordScreen() {
    const { settings } = useSettings();
    const { user, refreshProfile, logout, mustChangePassword } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';
    
    // Check if this is a forced password change (from default login)
    const isForcedChange = mustChangePassword === true;

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const inputBg = isDark ? '#2C2E43' : '#F5F5F5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const validatePassword = (): boolean => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Semua field harus diisi');
            return false;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'Password baru minimal 6 karakter');
            return false;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Password baru dan konfirmasi tidak cocok');
            return false;
        }

        if (newPassword === currentPassword) {
            Alert.alert('Error', 'Password baru harus berbeda dengan password lama');
            return false;
        }

        return true;
    };

    const handleChangePassword = async () => {
        if (!validatePassword()) return;

        setLoading(true);

        try {
            await authApi.changePassword(currentPassword, newPassword);
            
            // Refresh profile to update mustChangePassword flag
            await refreshProfile();
            
            Alert.alert(
                'Berhasil!',
                'Password berhasil diubah.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Navigate to main app after password change
                            router.replace('/(tabs)');
                        },
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Gagal mengubah password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Header */}
                    <View style={styles.header}>
                        {isForcedChange ? (
                            // If forced change, show logout button instead of back
                            <TouchableOpacity 
                                onPress={() => {
                                    Alert.alert(
                                        'Logout',
                                        'Anda harus mengubah password sebelum melanjutkan. Apakah Anda yakin ingin logout?',
                                        [
                                            { text: 'Batal', style: 'cancel' },
                                            {
                                                text: 'Logout',
                                                style: 'destructive',
                                                onPress: async () => {
                                                    await logout();
                                                    router.replace('/login');
                                                },
                                            },
                                        ]
                                    );
                                }} 
                                style={styles.headerBtn}
                            >
                                <Ionicons name="log-out-outline" size={24} color={textColor} />
                            </TouchableOpacity>
                        ) : (
                            // Normal back button for optional password change
                            <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                                <Ionicons name="arrow-back" size={24} color={textColor} />
                            </TouchableOpacity>
                        )}
                        <Text style={[styles.headerTitle, { color: textColor }]}>
                            Ubah Password
                        </Text>
                        <View style={styles.headerBtn} />
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                            <Ionicons 
                                name={isForcedChange ? "warning" : "shield-checkmark"} 
                                size={48} 
                                color={isForcedChange ? "#FF9500" : accentColor} 
                            />
                            <Text style={[styles.infoTitle, { color: textColor }]}>
                                {isForcedChange ? "Ubah Password Wajib" : "Keamanan Akun"}
                            </Text>
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                {isForcedChange 
                                    ? "Anda menggunakan password default. Untuk keamanan, Anda harus mengubah password sebelum melanjutkan."
                                    : "Pastikan password baru Anda kuat dan unik untuk menjaga keamanan akun."
                                }
                            </Text>
                        </View>

                        {/* Form */}
                        <View style={[styles.formCard, { backgroundColor: cardColor }]}>
                            {/* Current Password */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Password Lama
                                </Text>
                                <View style={[styles.passwordInput, { backgroundColor: inputBg, borderColor }]}>
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={currentPassword}
                                        onChangeText={setCurrentPassword}
                                        placeholder="Masukkan password lama"
                                        placeholderTextColor={subTextColor}
                                        secureTextEntry={!showCurrent}
                                        autoCapitalize="none"
                                    />
                                    <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
                                        <Ionicons
                                            name={showCurrent ? 'eye-off' : 'eye'}
                                            size={20}
                                            color={subTextColor}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* New Password */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Password Baru
                                </Text>
                                <View style={[styles.passwordInput, { backgroundColor: inputBg, borderColor }]}>
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        placeholder="Minimal 8 karakter"
                                        placeholderTextColor={subTextColor}
                                        secureTextEntry={!showNew}
                                        autoCapitalize="none"
                                    />
                                    <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                                        <Ionicons
                                            name={showNew ? 'eye-off' : 'eye'}
                                            size={20}
                                            color={subTextColor}
                                        />
                                    </TouchableOpacity>
                                </View>
                                {newPassword.length > 0 && newPassword.length < 6 && (
                                    <Text style={styles.errorText}>Minimal 6 karakter</Text>
                                )}
                            </View>

                            {/* Confirm Password */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Konfirmasi Password Baru
                                </Text>
                                <View style={[styles.passwordInput, { backgroundColor: inputBg, borderColor }]}>
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        placeholder="Ulangi password baru"
                                        placeholderTextColor={subTextColor}
                                        secureTextEntry={!showConfirm}
                                        autoCapitalize="none"
                                    />
                                    <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                                        <Ionicons
                                            name={showConfirm ? 'eye-off' : 'eye'}
                                            size={20}
                                            color={subTextColor}
                                        />
                                    </TouchableOpacity>
                                </View>
                                {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                                    <Text style={styles.errorText}>Password tidak cocok</Text>
                                )}
                            </View>

                            {/* Password Requirements */}
                            <View style={[styles.requirementsBox, { backgroundColor: inputBg }]}>
                                <Text style={[styles.requirementsTitle, { color: textColor }]}>
                                    Persyaratan Password:
                                </Text>
                                <View style={styles.requirement}>
                                    <Ionicons
                                        name={newPassword.length >= 6 ? 'checkmark-circle' : 'ellipse-outline'}
                                        size={16}
                                        color={newPassword.length >= 6 ? '#2DCE89' : subTextColor}
                                    />
                                    <Text style={[styles.requirementText, { color: subTextColor }]}>
                                        Minimal 6 karakter
                                    </Text>
                                </View>
                                <View style={styles.requirement}>
                                    <Ionicons
                                        name={
                                            newPassword === confirmPassword && newPassword.length > 0
                                                ? 'checkmark-circle'
                                                : 'ellipse-outline'
                                        }
                                        size={16}
                                        color={
                                            newPassword === confirmPassword && newPassword.length > 0
                                                ? '#2DCE89'
                                                : subTextColor
                                        }
                                    />
                                    <Text style={[styles.requirementText, { color: subTextColor }]}>
                                        Password cocok
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Action Buttons */}
                        <View style={styles.buttonContainer}>
                            {!isForcedChange && (
                                <TouchableOpacity
                                    style={[styles.button, styles.cancelButton, { borderColor }]}
                                    onPress={() => router.back()}
                                >
                                    <Text style={[styles.cancelButtonText, { color: textColor }]}>
                                        Batal
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    styles.saveButton,
                                    { backgroundColor: accentColor },
                                    loading && styles.buttonDisabled,
                                    isForcedChange && { flex: 1 }, // Full width if no cancel button
                                ]}
                                onPress={handleChangePassword}
                                disabled={loading}
                            >
                                <Text style={styles.saveButtonText}>
                                    {loading ? 'Menyimpan...' : 'Ubah Password'}
                                </Text>
                            </TouchableOpacity>
                        </View>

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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    headerBtn: {
        padding: 4,
        width: 32,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    infoCard: {
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    infoTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 12,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    formCard: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    passwordInput: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 14,
        borderWidth: 1,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 12,
        marginTop: 4,
    },
    requirementsBox: {
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
    },
    requirementsTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
    },
    requirement: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    requirementText: {
        fontSize: 13,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    cancelButton: {
        borderWidth: 1,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    saveButton: {},
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonDisabled: {
        opacity: 0.6,
    },
});
