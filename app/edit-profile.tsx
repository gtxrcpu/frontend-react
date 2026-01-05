import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import * as authApi from '../services/authApi';

export default function EditProfileScreen() {
    const { settings } = useSettings();
    const { user, refreshProfile } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [alamat, setAlamat] = useState(user?.alamat || '');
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

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Nama tidak boleh kosong');
            return;
        }

        if (!email.trim()) {
            Alert.alert('Error', 'Email tidak boleh kosong');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Error', 'Format email tidak valid');
            return;
        }

        setLoading(true);

        try {
            await authApi.updateProfile({
                name: name.trim(),
                email: email.trim(),
                alamat: alamat.trim(),
            });

            await refreshProfile();

            Alert.alert(
                'Berhasil!',
                'Profil berhasil diperbarui',
                [
                    {
                        text: 'OK',
                        onPress: () => router.back(),
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Gagal memperbarui profil');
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
                        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                            <Ionicons name="arrow-back" size={24} color={textColor} />
                        </TouchableOpacity>
                        <Text style={[styles.headerTitle, { color: textColor }]}>
                            Edit Profil
                        </Text>
                        <View style={styles.headerBtn} />
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                            <Ionicons name="person-circle" size={48} color={accentColor} />
                            <Text style={[styles.infoTitle, { color: textColor }]}>
                                Informasi Profil
                            </Text>
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                Perbarui informasi profil Anda di bawah ini
                            </Text>
                        </View>

                        {/* Form */}
                        <View style={[styles.formCard, { backgroundColor: cardColor }]}>
                            {/* NIM (Read-only) */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    NIM
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor, opacity: 0.6 }]}>
                                    <Ionicons name="card-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={user?.nim}
                                        editable={false}
                                    />
                                    <Ionicons name="lock-closed" size={16} color={subTextColor} />
                                </View>
                                <Text style={[styles.helperText, { color: subTextColor }]}>
                                    NIM tidak dapat diubah
                                </Text>
                            </View>

                            {/* Name */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Nama Lengkap *
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="person-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="Masukkan nama lengkap"
                                        placeholderTextColor={subTextColor}
                                    />
                                </View>
                            </View>

                            {/* Email */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Email *
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="mail-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={email}
                                        onChangeText={setEmail}
                                        placeholder="email@example.com"
                                        placeholderTextColor={subTextColor}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>
                            </View>

                            {/* Prodi (Read-only) */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Program Studi
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor, opacity: 0.6 }]}>
                                    <Ionicons name="school-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={user?.prodi}
                                        editable={false}
                                    />
                                    <Ionicons name="lock-closed" size={16} color={subTextColor} />
                                </View>
                                <Text style={[styles.helperText, { color: subTextColor }]}>
                                    Program studi tidak dapat diubah
                                </Text>
                            </View>

                            {/* Alamat */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Alamat
                                </Text>
                                <View style={[styles.textAreaContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="location-outline" size={20} color={subTextColor} style={styles.textAreaIcon} />
                                    <TextInput
                                        style={[styles.textArea, { color: textColor }]}
                                        value={alamat}
                                        onChangeText={setAlamat}
                                        placeholder="Masukkan alamat lengkap"
                                        placeholderTextColor={subTextColor}
                                        multiline
                                        numberOfLines={4}
                                        textAlignVertical="top"
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Action Buttons */}
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton, { borderColor }]}
                                onPress={() => router.back()}
                                disabled={loading}
                            >
                                <Text style={[styles.cancelButtonText, { color: textColor }]}>
                                    Batal
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    styles.saveButton,
                                    { backgroundColor: accentColor },
                                    loading && styles.buttonDisabled,
                                ]}
                                onPress={handleSave}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.saveButtonText}>Simpan</Text>
                                )}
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
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 14,
        borderWidth: 1,
        gap: 12,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
    },
    textAreaContainer: {
        flexDirection: 'row',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderWidth: 1,
        gap: 12,
    },
    textAreaIcon: {
        marginTop: 2,
    },
    textArea: {
        flex: 1,
        fontSize: 16,
        minHeight: 80,
    },
    helperText: {
        fontSize: 12,
        marginTop: 4,
        fontStyle: 'italic',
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
