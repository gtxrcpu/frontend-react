import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
    const { settings } = useSettings();
    const { login } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [nim, setNim] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const inputBg = isDark ? '#2C2E43' : '#F5F5F5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const handleLogin = async () => {
        setError('');
        setLoading(true);

        if (!nim || !password) {
            setError('NIM dan password harus diisi');
            setLoading(false);
            return;
        }

        try {
            const success = await login(nim, password);

            if (success) {
                // Navigate to main app
                router.replace('/');
            } else {
                setError('NIM atau password salah');
            }
        } catch (err: any) {
            setError(err.message || 'Login gagal. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.keyboardView}
                    >
                        <ScrollView
                            contentContainerStyle={styles.scrollContent}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* Logo/Header */}
                            <View style={styles.header}>
                                <View style={[styles.logoContainer, { backgroundColor: accentColor + '20' }]}>
                                    <Ionicons name="school" size={48} color={accentColor} />
                                </View>
                                <Text style={[styles.title, { color: textColor }]}>SIAKAD Mobile</Text>
                                <Text style={[styles.subtitle, { color: subTextColor }]}>
                                    Sistem Informasi Akademik
                                </Text>
                            </View>

                            {/* Login Form */}
                            <View style={[styles.formContainer, { backgroundColor: cardColor }]}>
                                <Text style={[styles.formTitle, { color: textColor }]}>Masuk</Text>

                                {/* Error Message */}
                                {error ? (
                                    <View style={styles.errorContainer}>
                                        <Ionicons name="alert-circle" size={20} color="#F5365C" />
                                        <Text style={styles.errorText}>{error}</Text>
                                    </View>
                                ) : null}

                                {/* NIM Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: subTextColor }]}>NIM</Text>
                                    <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                        <Ionicons name="person-outline" size={20} color={subTextColor} />
                                        <TextInput
                                            style={[styles.input, { color: textColor }]}
                                            placeholder="Masukkan NIM"
                                            placeholderTextColor={subTextColor}
                                            value={nim}
                                            onChangeText={setNim}
                                            autoCapitalize="none"
                                            keyboardType="numeric"
                                        />
                                    </View>
                                </View>

                                {/* Password Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: subTextColor }]}>Password</Text>
                                    <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                        <Ionicons name="lock-closed-outline" size={20} color={subTextColor} />
                                        <TextInput
                                            style={[styles.input, { color: textColor }]}
                                            placeholder="Masukkan password"
                                            placeholderTextColor={subTextColor}
                                            value={password}
                                            onChangeText={setPassword}
                                            secureTextEntry={!showPassword}
                                        />
                                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                            <Ionicons
                                                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                                size={20}
                                                color={subTextColor}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Login Button */}
                                <TouchableOpacity
                                    style={[styles.loginButton, { backgroundColor: accentColor }]}
                                    onPress={handleLogin}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <>
                                            <Text style={styles.loginButtonText}>Masuk</Text>
                                            <Ionicons name="arrow-forward" size={20} color="#fff" />
                                        </>
                                    )}
                                </TouchableOpacity>

                                {/* Info */}
                                <View style={styles.demoInfo}>
                                    <Text style={[styles.demoText, { color: subTextColor }]}>
                                        Gunakan NIM dan password yang telah terdaftar
                                    </Text>
                                </View>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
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
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '500',
    },
    formContainer: {
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    formTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 24,
        textAlign: 'center',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5365C20',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
        gap: 8,
    },
    errorText: {
        color: '#F5365C',
        fontSize: 14,
        flex: 1,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        gap: 12,
    },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
    },

    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 16,
        borderRadius: 12,
        marginBottom: 20,
        marginTop: 8,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    demoInfo: {
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingTop: 16,
        alignItems: 'center',
    },
    demoTitle: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
    },
    demoText: {
        fontSize: 12,
    },
});
