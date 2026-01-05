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
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddTaskScreen() {
    const { settings } = useSettings();
    const { user } = useAuth();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [mataKuliah, setMataKuliah] = useState('');
    const [deadline, setDeadline] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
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

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDeadline(selectedDate);
        }
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            Alert.alert('❌ Error', 'Judul tugas harus diisi');
            return;
        }

        if (!mataKuliah.trim()) {
            Alert.alert('❌ Error', 'Mata kuliah harus diisi');
            return;
        }

        // Format deadline for display
        const deadlineFormatted = deadline.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });

        // Show confirmation alert before submitting
        Alert.alert(
            '📝 Konfirmasi Tambah Tugas',
            `Apakah Anda yakin ingin menambahkan tugas ini?\n\nJudul: ${title}\nMata Kuliah: ${mataKuliah}\nDeadline: ${deadlineFormatted}`,
            [
                {
                    text: 'Batal',
                    style: 'cancel',
                },
                {
                    text: 'Tambah',
                    onPress: async () => {
                        setLoading(true);

                        try {
                            // Simulate API call
                            await new Promise(resolve => setTimeout(resolve, 1500));

                            console.log('✅ Tugas berhasil ditambahkan:', { title, mataKuliah, deadline, user: user?.nim });
                            
                            setLoading(false);
                            
                            // Show success alert after a small delay to ensure previous alert is closed
                            setTimeout(() => {
                                Alert.alert(
                                    '✅ Berhasil!',
                                    `Tugas berhasil ditambahkan!\n\nJudul: ${title}\nMata Kuliah: ${mataKuliah}\nDeadline: ${deadlineFormatted}\n\nTugas telah disimpan dan notifikasi dikirim.`,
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
                            Alert.alert('❌ Error', error.message || 'Gagal menambahkan tugas');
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
                            Tambah Tugas Baru
                        </Text>
                        <View style={styles.headerBtn} />
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Info Card */}
                        <View style={[styles.infoCard, { backgroundColor: cardColor }]}>
                            <Ionicons name="document-text" size={48} color={accentColor} />
                            <Text style={[styles.infoTitle, { color: textColor }]}>
                                Tugas Baru
                            </Text>
                            <Text style={[styles.infoText, { color: subTextColor }]}>
                                Tambahkan tugas baru untuk mahasiswa. Notifikasi akan dikirim otomatis.
                            </Text>
                        </View>

                        {/* Form */}
                        <View style={[styles.formCard, { backgroundColor: cardColor }]}>
                            {/* Title */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Judul Tugas *
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="create-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={title}
                                        onChangeText={setTitle}
                                        placeholder="Contoh: Tugas Pemrograman Web"
                                        placeholderTextColor={subTextColor}
                                    />
                                </View>
                            </View>

                            {/* Mata Kuliah */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Mata Kuliah *
                                </Text>
                                <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="book-outline" size={20} color={subTextColor} />
                                    <TextInput
                                        style={[styles.input, { color: textColor }]}
                                        value={mataKuliah}
                                        onChangeText={setMataKuliah}
                                        placeholder="Contoh: Pemrograman Web"
                                        placeholderTextColor={subTextColor}
                                    />
                                </View>
                            </View>

                            {/* Description */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Deskripsi
                                </Text>
                                <View style={[styles.textAreaContainer, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="list-outline" size={20} color={subTextColor} style={styles.textAreaIcon} />
                                    <TextInput
                                        style={[styles.textArea, { color: textColor }]}
                                        value={description}
                                        onChangeText={setDescription}
                                        placeholder="Deskripsi tugas (opsional)"
                                        placeholderTextColor={subTextColor}
                                        multiline
                                        numberOfLines={4}
                                        textAlignVertical="top"
                                    />
                                </View>
                            </View>

                            {/* Deadline */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>
                                    Deadline
                                </Text>
                                <TouchableOpacity
                                    style={[styles.inputContainer, { backgroundColor: inputBg, borderColor }]}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Ionicons name="calendar-outline" size={20} color={subTextColor} />
                                    <Text style={[styles.dateText, { color: textColor }]}>
                                        {formatDate(deadline)}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color={subTextColor} />
                                </TouchableOpacity>
                            </View>

                            {showDatePicker && (
                                <DateTimePicker
                                    value={deadline}
                                    mode="datetime"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={handleDateChange}
                                    minimumDate={new Date()}
                                />
                            )}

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
                                        <Ionicons name="checkmark" size={20} color="#fff" />
                                        <Text style={styles.saveButtonText}>Tambah Tugas</Text>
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
    dateText: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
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
