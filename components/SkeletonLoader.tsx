import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';

interface SkeletonLoaderProps {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export default function SkeletonLoader({
    width = '100%',
    height = 20,
    borderRadius = 8,
    style
}: SkeletonLoaderProps) {
    const shimmerAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const shimmer = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnimation, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnimation, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        shimmer.start();

        return () => shimmer.stop();
    }, []);

    const opacity = shimmerAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <Animated.View
            style={[
                styles.skeleton,
                {
                    width,
                    height,
                    borderRadius,
                    opacity,
                },
                style,
            ]}
        />
    );
}

export function SkeletonCard({ isDark = false }: { isDark?: boolean }) {
    const bgColor = isDark ? '#2C2E43' : '#E8EAF6';

    return (
        <View style={[styles.card, { backgroundColor: bgColor }]}>
            <View style={styles.cardHeader}>
                <SkeletonLoader width={60} height={60} borderRadius={30} />
                <View style={styles.cardHeaderText}>
                    <SkeletonLoader width={120} height={16} />
                    <SkeletonLoader width={80} height={12} style={{ marginTop: 8 }} />
                </View>
            </View>
            <SkeletonLoader width="100%" height={14} style={{ marginTop: 12 }} />
            <SkeletonLoader width="80%" height={14} style={{ marginTop: 8 }} />
        </View>
    );
}

export function SkeletonTaskCard({ isDark = false }: { isDark?: boolean }) {
    const bgColor = isDark ? '#1E2139' : '#FFFFFF';

    return (
        <View style={[styles.taskCard, { backgroundColor: bgColor }]}>
            <View style={styles.taskHeader}>
                <SkeletonLoader width={24} height={24} borderRadius={12} />
                <SkeletonLoader width={100} height={16} style={{ marginLeft: 12 }} />
            </View>
            <SkeletonLoader width="100%" height={14} style={{ marginTop: 12 }} />
            <SkeletonLoader width="60%" height={14} style={{ marginTop: 8 }} />
            <View style={styles.taskFooter}>
                <SkeletonLoader width={80} height={12} />
                <SkeletonLoader width={60} height={12} />
            </View>
        </View>
    );
}

export function SkeletonProfileHeader({ isDark = false }: { isDark?: boolean }) {
    return (
        <View style={styles.profileHeader}>
            <SkeletonLoader width={120} height={120} borderRadius={60} />
            <SkeletonLoader width={160} height={20} style={{ marginTop: 16 }} />
            <SkeletonLoader width={120} height={14} style={{ marginTop: 8 }} />
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#CCCCCC',
    },
    card: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardHeaderText: {
        marginLeft: 12,
        flex: 1,
    },
    taskCard: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    taskHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    taskFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
    },
    profileHeader: {
        alignItems: 'center',
        paddingVertical: 24,
    },
});
