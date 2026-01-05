import React from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSettings } from '../context/SettingsContext';

interface PhotoPickerProps {
    visible: boolean;
    onClose: () => void;
    onImageSelected: (uri: string) => void;
}

export default function PhotoPicker({ visible, onClose, onImageSelected }: PhotoPickerProps) {
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const requestCameraPermission = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Camera permission is required to take photos. Please enable it in your device settings.',
                [{ text: 'OK' }]
            );
            return false;
        }
        return true;
    };

    const requestMediaLibraryPermission = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Media library permission is required to select photos. Please enable it in your device settings.',
                [{ text: 'OK' }]
            );
            return false;
        }
        return true;
    };

    const handleTakePhoto = async () => {
        const hasPermission = await requestCameraPermission();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                onImageSelected(result.assets[0].uri);
                onClose();
            }
        } catch (error) {
            console.error('Error taking photo:', error);
            Alert.alert('Error', 'Failed to take photo. Please try again.');
        }
    };

    const handlePickFromGallery = async () => {
        const hasPermission = await requestMediaLibraryPermission();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                onImageSelected(result.assets[0].uri);
                onClose();
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: textColor }]}>
                            Pilih Foto Profil
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.option, { borderBottomColor: isDark ? '#3A3D5A' : '#E0E0E0' }]}
                        onPress={handleTakePhoto}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: accentColor + '20' }]}>
                            <Ionicons name="camera" size={24} color={accentColor} />
                        </View>
                        <View style={styles.optionText}>
                            <Text style={[styles.optionTitle, { color: textColor }]}>Ambil Foto</Text>
                            <Text style={[styles.optionSubtitle, { color: subTextColor }]}>
                                Gunakan kamera
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.option, { borderBottomColor: isDark ? '#3A3D5A' : '#E0E0E0' }]}
                        onPress={handlePickFromGallery}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: '#2DCE8920' }]}>
                            <Ionicons name="images" size={24} color="#2DCE89" />
                        </View>
                        <View style={styles.optionText}>
                            <Text style={[styles.optionTitle, { color: textColor }]}>Pilih dari Galeri</Text>
                            <Text style={[styles.optionSubtitle, { color: subTextColor }]}>
                                Pilih foto yang sudah ada
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={subTextColor} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.cancelButton, { borderColor: isDark ? '#3A3D5A' : '#E0E0E0' }]}
                        onPress={onClose}
                    >
                        <Text style={[styles.cancelText, { color: textColor }]}>Batal</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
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
    },
    modalHeader: {
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    optionText: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    optionSubtitle: {
        fontSize: 14,
    },
    cancelButton: {
        marginTop: 16,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
