import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Task } from '../context/TaskContext';

interface SwipeableTaskCardProps {
    task: Task;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
    onToggle: (id: string) => void;
    formatDate: (dateString: string) => string;
    isDark?: boolean;
}

export default function SwipeableTaskCard({
    task,
    onEdit,
    onDelete,
    onToggle,
    formatDate,
    isDark = false,
}: SwipeableTaskCardProps) {
    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    const getStatusColor = (status: string): string => {
        return status === 'completed' ? '#2DCE89' : '#FFA726';
    };

    // Right swipe action (Delete)
    const renderRightActions = (
        progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>
    ) => {
        const trans = dragX.interpolate({
            inputRange: [-100, 0],
            outputRange: [0, 100],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.rightActionsContainer}>
                <Animated.View
                    style={[
                        styles.deleteAction,
                        {
                            transform: [{ translateX: trans }],
                        },
                    ]}
                >
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => onDelete(task.id)}
                    >
                        <Ionicons name="trash" size={24} color="#FFF" />
                        <Text style={styles.actionText}>Hapus</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        );
    };

    // Left swipe action (Complete/Uncomplete)
    const renderLeftActions = (
        progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>
    ) => {
        const trans = dragX.interpolate({
            inputRange: [0, 100],
            outputRange: [-100, 0],
            extrapolate: 'clamp',
        });

        const isCompleted = task.status === 'completed';

        return (
            <View style={styles.leftActionsContainer}>
                <Animated.View
                    style={[
                        styles.completeAction,
                        {
                            transform: [{ translateX: trans }],
                            backgroundColor: isCompleted ? '#FFA726' : '#2DCE89',
                        },
                    ]}
                >
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => onToggle(task.id)}
                    >
                        <Ionicons
                            name={isCompleted ? 'close-circle' : 'checkmark-circle'}
                            size={24}
                            color="#FFF"
                        />
                        <Text style={styles.actionText}>
                            {isCompleted ? 'Batal' : 'Selesai'}
                        </Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        );
    };

    return (
        <Swipeable
            renderRightActions={renderRightActions}
            renderLeftActions={renderLeftActions}
            overshootRight={false}
            overshootLeft={false}
        >
            <View style={[styles.taskCard, { backgroundColor: cardColor }]}>
                <View style={styles.taskHeader}>
                    <View style={styles.taskInfo}>
                        <Text style={[styles.taskTitle, { color: textColor }]}>
                            {task.title}
                        </Text>
                        <Text style={[styles.taskMataKuliah, { color: accentColor }]}>
                            {task.mataKuliah}
                        </Text>
                    </View>
                    <TouchableOpacity onPress={() => onToggle(task.id)}>
                        <View
                            style={[
                                styles.statusBadge,
                                { backgroundColor: getStatusColor(task.status) + '20' },
                            ]}
                        >
                            <Text style={[styles.statusText, { color: getStatusColor(task.status) }]}>
                                {task.status === 'completed' ? 'Selesai' : 'Pending'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {task.description ? (
                    <Text style={[styles.taskDescription, { color: subTextColor }]} numberOfLines={2}>
                        {task.description}
                    </Text>
                ) : null}

                <View style={styles.taskFooter}>
                    <View style={styles.deadlineContainer}>
                        <Ionicons name="calendar-outline" size={16} color={subTextColor} />
                        <Text style={[styles.deadlineText, { color: subTextColor }]}>
                            {formatDate(task.deadline)}
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.editButton, { backgroundColor: accentColor + '20' }]}
                        onPress={() => onEdit(task)}
                    >
                        <Ionicons name="create-outline" size={18} color={accentColor} />
                    </TouchableOpacity>
                </View>
            </View>
        </Swipeable>
    );
}

const styles = StyleSheet.create({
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
    editButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rightActionsContainer: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    deleteAction: {
        backgroundColor: '#FF3B30',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingHorizontal: 20,
        borderRadius: 12,
        marginLeft: 12,
    },
    leftActionsContainer: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    completeAction: {
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        borderRadius: 12,
        marginRight: 12,
    },
    actionButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 80,
    },
    actionText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 12,
        marginTop: 4,
    },
});
