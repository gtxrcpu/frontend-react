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

type MessageType = 'dosen' | 'akademik';

export default function MessageScreen() {
    const { settings } = useSettings();
    const { user } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState<MessageType>('dosen');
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

    const handleSubmit = async () => {
        if (!title.trim()) {
            Alert.alert('❌ Error', 'Judul pesan harus diisi');
            return;
        }

        if (!message.trim()) {
            Alert.alert('❌ Error', 'Isi pesan harus diisi');
            return;
        }

        // Show confirmation alert before submitting
        Alert.alert(
            '📨 Konfirmasi Kirim Pesan',
            `Apakah Anda yakin ingin mengirim pesan ${messageType}?\n\nJudul: ${title}\n\nPesan ini akan dikirim ke semua mahasiswa.`,
            [
                {
                    text: 'Batal',
                    style: 'cancel',
                },
                {
                    text: 'Kirim',
                    onPress: async () => {
                        setLoading(true);

                        try {
                            // Simulate API call
                            await new Promise(resolve => setTimeout(resolve, 1500));

                            console.log('✅ Pesan berhasil dikirim:', { title, messageType, user: user?.nim });
                            
                            setLoading(false);
                            
                            // Show success alert after a small delay to ensure previous alert is closed
                            setTimeout(() => {
                                Alert.alert(
                                    '✅ Berhasil!',
                                    `Pesan ${messageType} berhasil dikirim!\n\nJudul: ${title}\nTipe: ${messageType.toUpperCase()}\n\nNotifikasi telah dikirim ke semua mahasiswa.`,
                                    [
                                        {
                                            text: 'OK',
                                            onPress: () => {
                                                router.back();
                                            },
                                        },
                                    ]
                                );
                            }, 100);
                        } catch (error: any) {
                            setLoading(false);
                            Alert.alert('❌ Error', error.message || 'Gagal menambahkan pesan');
                        }
                    },
                },
            ]
        );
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
                            Tambah Pesan Baru
                        </Text>
                        <View style={styles.headerBtn} />
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                            <Ionicons name="mail" size={48} color={accentColor} />
                            <Text style={[styles.infoTitle, { color: textColor }]}>
                                Pesan Baru
                            </Text>
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                Kirim pesan dari dosen atau akademik. Notifikasi akan dikirim otomatis.
                            </Text>
                        </View>

                        {/* Form */}
                        <View style={[styles.formCard, { backgroundColor: cardColor }]}>
                            {/* Message Type */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Tipe Pesan *
                                </Text>
                                <View style={styles.typeContainer}>
                                    <TouchableOpacity
                                        style={[
                                            styles.typeButton,
                                            { borderColor },
                                            messageType === 'dosen' && { backgroundColor: accentColor, borderColor: accentColor },
                                        ]}
                                        onPress={() => setMessageType('dosen')}
                                    >
                                        <Ionicons
                                            name="school"
                                            size={20}
                                            color={messageType === 'dosen' ? '#fff' : subTextColor}
                                        />
                                        <Text
                                            style={[
                                                styles.typeButtonText,
                                                { color: messageType === 'dosen' ? '#fff' : textColor },
                                            ]}
                                        >
                                            Pesan Dosen
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[
                                            styles.typeButton,
                                            { borderColor },
                                            messageType === 'akademik' && { backgroundColor: accentColor, borderColor: accentColor },
                                        ]}
                                        onPress={() => setMessageType('akademik')}
                                    >
                                        <Ionicons
                                            name="business"
                                            size={20}
                                            color={messageType === 'akademik' ? '#fff' : subTextColor}
                                        />
                                        <Text
                                            style={[
                                                styles.typeButtonText,
                                                { color: messageType === 'akademik' ? '#fff' : textColor },
                                            ]}
                                        >
                                            Pesan Akademik
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Title */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Judul Pesan *
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="text-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={title}
                                        onChangeText={setTitle}
                                        placeholder="Contoh: Pengumuman Ujian Tengah Semester"
                                        placeholderTextColor={subTextColor}
                                    />
                                </View>
                            </View>

                            {/* Message */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Isi Pesan *
                                </Text>
                                <View style={[styles.textAreaContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="document-text-outline" size={20} color={subTextColor} style={styles.textAreaIcon} />
                                    <TextInput
                                        style={[styles.textArea, { color: textColor }]}
                                        value={message}
                                        onChangeText={setMessage}
                                        placeholder="Tulis pesan lengkap di sini..."
                                        placeholderTextColor={subTextColor}
                                        multiline
                                        numberOfLines={6}
                                        textAlignVertical="top"
                                    />
                                </View>
                            </View>

                            {/* Created By */}
                            <View style={[styles.infoBox, { backgroundColor: inputBg }]}>
                                <Ionicons name="person" size={16} color={subTextColor} />
                                <Text style={[styles.infoBoxText, { color: subTextColor }]}>
                                    Dibuat oleh: {user?.name} ({user?.nim})
                                </Text>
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
                                onPress={handleSubmit}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="send" size={20} color="#fff" />
                                        <Text style={styles.saveButtonText}>Kirim Pesan</Text>
                                    </>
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
    typeContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 2,
    },
    typeButtonText: {
        fontSize: 14,
        fontWeight: '600',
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
        minHeight: 120,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        gap: 8,
        marginTop: 8,
    },
    infoBoxText: {
        fontSize: 13,
        flex: 1,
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
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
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
