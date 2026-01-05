import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

export enum NotificationType {
    NEW_ASSIGNMENT = 'new_assignment',
    LECTURER_MESSAGE = 'lecturer_message',
    ACADEMIC_MESSAGE = 'academic_message',
    TASK_REMINDER = 'task_reminder',
    GENERAL = 'general',
}

export interface NotificationData {
    type: NotificationType;
    title: string;
    body: string;
    data?: {
        assignmentId?: string;
        messageId?: string;
        courseCode?: string;
        lecturerName?: string;
        priority?: 'high' | 'normal' | 'low';
        actionUrl?: string;
    };
}

// Send notification for new assignment from lecturer
export const sendNewAssignmentNotification = async (
    assignmentTitle: string,
    courseCode: string,
    lecturerName: string,
    deadline: string
): Promise<void> => {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '📚 Tugas Baru dari Dosen',
                body: `${lecturerName} - ${courseCode}: ${assignmentTitle}\nDeadline: ${deadline}`,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: NotificationType.NEW_ASSIGNMENT,
                    courseCode,
                    lecturerName,
                    assignmentTitle,
                    deadline,
                    actionUrl: '/tugas',
                },
            },
            trigger: null, // Immediate
        });
    } catch (error) {
        console.error('Error sending new assignment notification:', error);
    }
};

// Send notification for new message from lecturer
export const sendLecturerMessageNotification = async (
    lecturerName: string,
    courseCode: string,
    messagePreview: string
): Promise<void> => {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: `💬 Pesan dari ${lecturerName}`,
                body: `${courseCode}: ${messagePreview}`,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
                data: {
                    type: NotificationType.LECTURER_MESSAGE,
                    lecturerName,
                    courseCode,
                    messagePreview,
                    actionUrl: '/pengumuman',
                },
            },
            trigger: null,
        });
    } catch (error) {
        console.error('Error sending lecturer message notification:', error);
    }
};

// Send notification for academic announcement
export const sendAcademicMessageNotification = async (
    title: string,
    message: string,
    priority: 'high' | 'normal' | 'low' = 'normal'
): Promise<void> => {
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: `🎓 Pesan Akademik: ${title}`,
                body: message,
                sound: true,
                priority:
                    priority === 'high'
                        ? Notifications.AndroidNotificationPriority.HIGH
                        : Notifications.AndroidNotificationPriority.DEFAULT,
                data: {
                    type: NotificationType.ACADEMIC_MESSAGE,
                    title,
                    message,
                    priority,
                    actionUrl: '/pengumuman',
                },
            },
            trigger: null,
        });
    } catch (error) {
        console.error('Error sending academic message notification:', error);
    }
};

// Handle notification tap/response
export const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data;

    console.log('Notification tapped:', data);

    // Navigate based on notification type
    if (data.type === NotificationType.NEW_ASSIGNMENT) {
        router.push('/tugas');
    } else if (data.type === NotificationType.LECTURER_MESSAGE) {
        router.push('/pengumuman');
    } else if (data.type === NotificationType.ACADEMIC_MESSAGE) {
        router.push('/pengumuman');
    } else if (data.actionUrl) {
        router.push(data.actionUrl as any);
    }
};

// Setup notification response listener
export const setupNotificationResponseListener = () => {
    return Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
};

// Simulate receiving notifications (for testing without backend)
export const simulateNotifications = {
    newAssignment: () =>
        sendNewAssignmentNotification(
            'Tugas Pemrograman Mobile - Chapter 5',
            'TIF301',
            'Dr. Budi Santoso',
            '15 Desember 2024'
        ),

    lecturerMessage: () =>
        sendLecturerMessageNotification(
            'Dr. Budi Santoso',
            'TIF301',
            'Kelas hari Rabu diganti menjadi hari Kamis. Mohon perhatiannya.'
        ),

    academicMessage: () =>
        sendAcademicMessageNotification(
            'Pengumuman UAS',
            'Ujian Akhir Semester akan dilaksanakan mulai tanggal 20 Desember 2024. Harap mempersiapkan diri dengan baik.',
            'high'
        ),
};
