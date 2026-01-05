import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FCMNotification } from '../services/fcmService';
import { handleNotificationNavigation } from '../services/notificationNavigation';

const { width } = Dimensions.get('window');

interface NotificationBannerProps {
    notification: FCMNotification | null;
    onDismiss: () => void;
    autoDismissDelay?: number; // in milliseconds
}

export default function NotificationBanner({
    notification,
    onDismiss,
    autoDismissDelay = 5000,
}: NotificationBannerProps) {
    const slideAnim = useRef(new Animated.Value(-100)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (notification) {
            // Show banner
            showBanner();

            // Auto-dismiss after delay
            dismissTimerRef.current = setTimeout(() => {
                hideBanner();
            }, autoDismissDelay);
        }

        return () => {
            if (dismissTimerRef.current) {
                clearTimeout(dismissTimerRef.current);
            }
        };
    }, [notification]);

    const showBanner = () => {
        Animated.parallel([
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 8,
            }),
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const hideBanner = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: -100,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onDismiss();
        });
    };

    const handleTap = () => {
        if (notification?.data) {
            handleNotificationNavigation(notification.data);
        }
        hideBanner();
    };

    const handleSwipeDown = () => {
        hideBanner();
    };

    if (!notification) {
        return null;
    }

    const getIconName = (): keyof typeof Ionicons.glyphMap => {
        switch (notification.data.type) {
            case 'tugas':
                return 'clipboard';
            case 'message_dosen':
                return 'mail';
            case 'message_akademik':
                return 'megaphone';
            default:
                return 'notifications';
        }
    };

    const getIconColor = (): string => {
        switch (notification.data.type) {
            case 'tugas':
                return '#FB6340';
            case 'message_dosen':
                return '#11CDEF';
            case 'message_akademik':
                return '#2DCE89';
            default:
                return '#5C6BC0';
        }
    };

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [{ translateY: slideAnim }],
                    opacity: opacityAnim,
                },
            ]}
        >
            <TouchableOpacity
                style={styles.banner}
                onPress={handleTap}
                activeOpacity={0.9}
            >
                <View style={[styles.iconContainer, { backgroundColor: getIconColor() + '20' }]}>
                    <Ionicons name={getIconName()} size={24} color={getIconColor()} />
                </View>

                <View style={styles.content}>
                    <Text style={styles.title} numberOfLines={1}>
                        {notification.title}
                    </Text>
                    <Text style={styles.body} numberOfLines={2}>
                        {notification.body}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={handleSwipeDown}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="close" size={20} color="#666" />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 10,
        left: 16,
        right: 16,
        zIndex: 9999,
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        gap: 12,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A1A',
        marginBottom: 4,
    },
    body: {
        fontSize: 14,
        color: '#666666',
        lineHeight: 18,
    },
    closeButton: {
        padding: 4,
    },
});
