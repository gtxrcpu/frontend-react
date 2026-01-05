import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { Task } from '../context/TaskContext';

interface TaskModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
    editTask?: Task | null;
}

const MATA_KULIAH_OPTIONS = [
    'Pemrograman Mobile',
    'Basis Data',
    'Jaringan Komputer',
    'Sistem Operasi',
    'Rekayasa Perangkat Lunak',
    'Kecerdasan Buatan',
    'Lainnya',
];

export default function TaskModal({ visible, onClose, onSave, editTask }: TaskModalProps) {
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [mataKuliah, setMataKuliah] = useState('');
    const [deadline, setDeadline] = useState('');
    const [deadlineDate, setDeadlineDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [status, setStatus] = useState<'pending' | 'completed'>('pending');
    const [showMataKuliahPicker, setShowMataKuliahPicker] = useState(false);

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const inputBg = isDark ? '#2C2E43' : '#F5F5F5';
    const borderColor = isDark ? '#3A3D5A' : '#E0E0E0';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    useEffect(() => {
        if (editTask) {
            setTitle(editTask.title);
            setDescription(editTask.description);
            setMataKuliah(editTask.mataKuliah);
            setDeadline(editTask.deadline);
            setDeadlineDate(new Date(editTask.deadline));
            setStatus(editTask.status);
        } else {
            resetForm();
        }
    }, [editTask, visible]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setMataKuliah('');
        setDeadline('');
        setDeadlineDate(new Date());
        setStatus('pending');
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        // On web, event is the input event, selectedDate is undefined
        if (Platform.OS === 'web') {
            const dateValue = event.target?.value;
            if (dateValue) {
                setDeadline(dateValue);
                setDeadlineDate(new Date(dateValue));
            }
            return;
        }

        setShowDatePicker(Platform.OS === 'ios'); // Keep open on iOS
        if (selectedDate) {
            setDeadlineDate(selectedDate);
            // Format date as YYYY-MM-DD
            const formatted = selectedDate.toISOString().split('T')[0];
            setDeadline(formatted);
        }
    };

    const formatDisplayDate = (dateString: string): string => {
        if (!dateString) return 'Pilih tanggal deadline';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleSave = () => {
        if (!title.trim() || !mataKuliah || !deadline) {
            alert('Mohon lengkapi semua field yang wajib diisi');
            return;
        }

        onSave({
            title: title.trim(),
            description: description.trim(),
            mataKuliah,
            deadline,
            status,
        });

        resetForm();
        onClose();
    };

    const handleCancel = () => {
        resetForm();
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
                    {/* Header */}
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: textColor }]}>
                            {editTask ? 'Edit Tugas' : 'Tambah Tugas'}
                        </Text>
                        <TouchableOpacity onPress={handleCancel}>
                            <Ionicons name="close" size={24} color={textColor} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Title */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: subTextColor }]}>
                                Judul Tugas <Text style={{ color: '#FF3B30' }}>*</Text>
                            </Text>
                            <TextInput
                                style={[styles.input, { backgroundColor: inputBg, borderColor, color: textColor }]}
                                placeholder="Masukkan judul tugas"
                                placeholderTextColor={subTextColor}
                                value={title}
                                onChangeText={setTitle}
                            />
                        </View>

                        {/* Description */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: subTextColor }]}>Deskripsi</Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    styles.textArea,
                                    { backgroundColor: inputBg, borderColor, color: textColor },
                                ]}
                                placeholder="Masukkan deskripsi tugas"
                                placeholderTextColor={subTextColor}
                                value={description}
                                onChangeText={setDescription}
                                multiline
                                numberOfLines={4}
                            />
                        </View>

                        {/* Mata Kuliah */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: subTextColor }]}>
                                Mata Kuliah <Text style={{ color: '#FF3B30' }}>*</Text>
                            </Text>
                            <TouchableOpacity
                                style={[styles.input, { backgroundColor: inputBg, borderColor }]}
                                onPress={() => setShowMataKuliahPicker(!showMataKuliahPicker)}
                            >
                                <Text style={[styles.inputText, { color: mataKuliah ? textColor : subTextColor }]}>
                                    {mataKuliah || 'Pilih mata kuliah'}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color={subTextColor} />
                            </TouchableOpacity>

                            {showMataKuliahPicker && (
                                <View style={[styles.picker, { backgroundColor: inputBg, borderColor }]}>
                                    {MATA_KULIAH_OPTIONS.map((option) => (
                                        <TouchableOpacity
                                            key={option}
                                            style={styles.pickerItem}
                                            onPress={() => {
                                                setMataKuliah(option);
                                                setShowMataKuliahPicker(false);
                                            }}
                                        >
                                            <Text style={[styles.pickerText, { color: textColor }]}>{option}</Text>
                                            {mataKuliah === option && (
                                                <Ionicons name="checkmark" size={20} color={accentColor} />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Deadline */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: subTextColor }]}>
                                Deadline <Text style={{ color: '#FF3B30' }}>*</Text>
                            </Text>
                            
                            {Platform.OS === 'web' ? (
                                // Web: Use HTML input type="date"
                                <View style={[styles.input, { backgroundColor: inputBg, borderColor }]}>
                                    <Ionicons name="calendar-outline" size={20} color={accentColor} />
                                    <input
                                        type="date"
                                        value={deadline}
                                        onChange={handleDateChange as any}
                                        min={new Date().toISOString().split('T')[0]}
                                        style={{
                                            flex: 1,
                                            border: 'none',
                                            background: 'transparent',
                                            color: isDark ? '#FFFFFF' : '#1A1A1A',
                                            fontSize: 16,
                                            padding: 0,
                                            outline: 'none',
                                        }}
                                    />
                                </View>
                            ) : (
                                // Mobile: Use TouchableOpacity + DateTimePicker
                                <>
                                    <TouchableOpacity
                                        style={[styles.input, { backgroundColor: inputBg, borderColor }]}
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            <Ionicons name="calendar-outline" size={20} color={accentColor} />
                                            <Text style={[styles.inputText, { color: deadline ? textColor : subTextColor }]}>
                                                {formatDisplayDate(deadline)}
                                            </Text>
                                        </View>
                                        <Ionicons name="chevron-down" size={20} color={subTextColor} />
                                    </TouchableOpacity>

                                    {showDatePicker && (
                                        <DateTimePicker
                                            value={deadlineDate}
                                            mode="date"
                                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                            onChange={handleDateChange}
                                            minimumDate={new Date()}
                                        />
                                    )}
                                </>
                            )}
                        </View>

                        {/* Status (only for edit) */}
                        {editTask && (
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: subTextColor }]}>Status</Text>
                                <View style={styles.statusContainer}>
                                    <TouchableOpacity
                                        style={[
                                            styles.statusButton,
                                            status === 'pending' && { backgroundColor: accentColor },
                                            { borderColor },
                                        ]}
                                        onPress={() => setStatus('pending')}
                                    >
                                        <Text
                                            style={[
                                                styles.statusText,
                                                { color: status === 'pending' ? '#fff' : textColor },
                                            ]}
                                        >
                                            Pending
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.statusButton,
                                            status === 'completed' && { backgroundColor: '#2DCE89' },
                                            { borderColor },
                                        ]}
                                        onPress={() => setStatus('completed')}
                                    >
                                        <Text
                                            style={[
                                                styles.statusText,
                                                { color: status === 'completed' ? '#fff' : textColor },
                                            ]}
                                        >
                                            Completed
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    </ScrollView>

                    {/* Actions */}
                    <View style={styles.modalActions}>
                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton, { borderColor }]}
                            onPress={handleCancel}
                        >
                            <Text style={[styles.buttonText, { color: textColor }]}>Batal</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.button, styles.saveButton, { backgroundColor: accentColor }]}
                            onPress={handleSave}
                        >
                            <Text style={[styles.buttonText, { color: '#fff' }]}>Simpan</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        borderWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    inputText: {
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    picker: {
        marginTop: 8,
        borderRadius: 12,
        borderWidth: 1,
        maxHeight: 200,
    },
    pickerItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    pickerText: {
        fontSize: 16,
    },
    statusContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    statusButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 16,
        fontWeight: '600',
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        borderWidth: 1,
    },
    saveButton: {},
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
