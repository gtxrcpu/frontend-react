import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Alert,
    TextInput,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useTasks, Task } from '../context/TaskContext';
import { useRouter } from 'expo-router';
import TaskModal from '../components/TaskModal';
import { SkeletonTaskCard } from '../components/SkeletonLoader';
import SwipeableTaskCard from '../components/SwipeableTaskCard';

type FilterType = 'all' | 'pending' | 'completed';

export default function TugasScreen() {
    const { settings } = useSettings();
    const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus, isLoading } = useTasks();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [filter, setFilter] = useState<FilterType>('all');
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const filteredTasks = tasks.filter((task) => {
        // Filter by status
        if (filter !== 'all' && task.status !== filter) return false;

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                task.title.toLowerCase().includes(query) ||
                task.mataKuliah.toLowerCase().includes(query) ||
                task.description?.toLowerCase().includes(query)
            );
        }

        return true;
    });

    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleAddTask = () => {
        setEditingTask(null);
        setModalVisible(true);
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setModalVisible(true);
    };

    const handleDeleteTask = (id: string) => {
        Alert.alert(
            'Hapus Tugas',
            'Apakah Anda yakin ingin menghapus tugas ini?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: () => deleteTask(id),
                },
            ]
        );
    };

    const handleSaveTask = async (taskData: Omit<Task, 'id' | 'createdAt'>) => {
        if (editingTask) {
            await updateTask(editingTask.id, taskData);
        } else {
            await addTask(taskData);
        }
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatusColor = (status: string): string => {
        return status === 'completed' ? '#2DCE89' : '#FFA726';
    };

    const renderTask = ({ item }: { item: Task }) => (
        <SwipeableTaskCard
            task={item}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onToggle={toggleTaskStatus}
            formatDate={formatDate}
            isDark={isDark}
        />
    );

    return (
        <GestureHandlerRootView style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Back Button */}
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: cardColor }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color={accentColor} />
                        <Text style={[styles.backText, { color: textColor }]}>Kembali</Text>
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: textColor }]}>Daftar Tugas</Text>
                        <Text style={[styles.subtitle, { color: subTextColor }]}>
                            {filteredTasks.length} tugas
                        </Text>
                    </View>

                    {/* Search Bar */}
                    <View style={[styles.searchContainer, { backgroundColor: cardColor }]}>
                        <Ionicons name="search" size={20} color={subTextColor} />
                        <TextInput
                            style={[styles.searchInput, { color: textColor }]}
                            placeholder="Cari tugas..."
                            placeholderTextColor={subTextColor}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color={subTextColor} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Filter Tabs */}
                    <View style={styles.filterContainer}>
                        <TouchableOpacity
                            style={[
                                styles.filterTab,
                                filter === 'all' && { backgroundColor: accentColor },
                                { borderColor: accentColor },
                            ]}
                            onPress={() => setFilter('all')}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    { color: filter === 'all' ? '#fff' : textColor },
                                ]}
                            >
                                Semua
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.filterTab,
                                filter === 'pending' && { backgroundColor: accentColor },
                                { borderColor: accentColor },
                            ]}
                            onPress={() => setFilter('pending')}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    { color: filter === 'pending' ? '#fff' : textColor },
                                ]}
                            >
                                Pending
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.filterTab,
                                filter === 'completed' && { backgroundColor: accentColor },
                                { borderColor: accentColor },
                            ]}
                            onPress={() => setFilter('completed')}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    { color: filter === 'completed' ? '#fff' : textColor },
                                ]}
                            >
                                Selesai
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Task List */}
                    {isLoading ? (
                        <View style={styles.listContent}>
                            <SkeletonTaskCard isDark={isDark} />
                            <SkeletonTaskCard isDark={isDark} />
                            <SkeletonTaskCard isDark={isDark} />
                        </View>
                    ) : (
                        <FlatList
                            data={filteredTasks}
                            renderItem={renderTask}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={styles.listContent}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                            }
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <Ionicons name="clipboard-outline" size={64} color={subTextColor} />
                                    <Text style={[styles.emptyText, { color: subTextColor }]}>
                                        {searchQuery ? 'Tidak ada tugas yang cocok' : 'Belum ada tugas'}
                                    </Text>
                                    <Text style={[styles.emptySubtext, { color: subTextColor }]}>
                                        {searchQuery ? 'Coba kata kunci lain' : 'Tap tombol + untuk menambah tugas baru'}
                                    </Text>
                                </View>
                            }
                        />
                    )}

                    {/* Floating Add Button */}
                    <TouchableOpacity
                        style={[styles.fab, { backgroundColor: accentColor }]}
                        onPress={handleAddTask}
                    >
                        <Ionicons name="add" size={28} color="#fff" />
                    </TouchableOpacity>

                    {/* Task Modal */}
                    <TaskModal
                        visible={modalVisible}
                        onClose={() => {
                            setModalVisible(false);
                            setEditingTask(null);
                        }}
                        onSave={handleSaveTask}
                        editTask={editingTask}
                    />
                </SafeAreaView>
            </LinearGradient>
        </GestureHandlerRootView>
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
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
        borderRadius: 12,
        alignSelf: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    backText: {
        fontSize: 16,
        fontWeight: '600',
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '500',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginBottom: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
    },
    filterContainer: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    filterTab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: 'center',
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 80,
    },
    taskCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    taskHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    taskInfo: {
        flex: 1,
    },
    taskTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 4,
    },
    taskMataKuliah: {
        fontSize: 14,
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    taskDescription: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    taskFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deadlineContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    deadlineText: {
        fontSize: 14,
    },
    taskActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
});
