import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { NotificationProvider, useNotifications } from '../NotificationContext';
import { AuthProvider } from '../AuthContext';
import { fcmService } from '../../services/fcmService';
import { notificationApi } from '../../services/notificationApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock dependencies
jest.mock('../../services/fcmService');
jest.mock('../../services/notificationApi');
jest.mock('@react-native-async-storage/async-storage');

// Mock AuthContext
jest.mock('../AuthContext', () => ({
    ...jest.requireActual('../AuthContext'),
    useAuth: jest.fn(),
}));

const { useAuth } = require('../AuthContext');

describe('NotificationContext', () => {
    const mockUser = {
        nim: '2024010101',
        name: 'Test User',
    };

    const mockToken = 'ExponentPushToken[test-token]';

    beforeEach(() => {
        jest.clearAllMocks();
        
        // Default mock implementations
        (useAuth as jest.Mock).mockReturnValue({
            user: mockUser,
            isAuthenticated: true,
            isLoading: false,
        });

        (fcmService.initialize as jest.Mock).mockResolvedValue(true);
        (fcmService.getCurrentToken as jest.Mock).mockReturnValue(mockToken);
        (fcmService.getDeviceInfo as jest.Mock).mockReturnValue({
            platform: 'android',
            deviceName: 'Test Device',
            osVersion: '13',
            appVersion: '1.0.0',
        });
        (fcmService.onNotificationReceived as jest.Mock).mockImplementation(() => {});
        (fcmService.onNotificationTapped as jest.Mock).mockImplementation(() => {});
        (fcmService.cleanup as jest.Mock).mockImplementation(() => {});

        (notificationApi.registerDeviceToken as jest.Mock).mockResolvedValue({
            success: true,
        });
        (notificationApi.getNotificationPreferences as jest.Mock).mockResolvedValue({
            success: true,
            data: {
                nim: mockUser.nim,
                enableTugas: true,
                enableMessageDosen: true,
                enableMessageAkademik: true,
                enableSound: true,
                enableVibration: true,
                quietHoursEnabled: false,
            },
        });

        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
        (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>
            <NotificationProvider>{children}</NotificationProvider>
        </AuthProvider>
    );

    describe('Initialization', () => {
        it('should initialize FCM when user is authenticated', async () => {
            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            expect(fcmService.initialize).toHaveBeenCalled();
            expect(result.current.deviceToken).toBe(mockToken);
            expect(result.current.permissionsGranted).toBe(true);
        });

        it('should register token with backend on initialization', async () => {
            renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(notificationApi.registerDeviceToken).toHaveBeenCalledWith(
                    mockUser.nim,
                    mockToken,
                    expect.any(Object)
                );
            });
        });

        it('should load preferences from backend', async () => {
            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.preferences).not.toBeNull();
            });

            expect(notificationApi.getNotificationPreferences).toHaveBeenCalledWith(mockUser.nim);
            expect(result.current.preferences?.enableTugas).toBe(true);
        });

        it('should not initialize when user is not authenticated', async () => {
            (useAuth as jest.Mock).mockReturnValue({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(fcmService.initialize).not.toHaveBeenCalled();
            });
        });
    });

    describe('Token Registration', () => {
        it('should handle token registration failure gracefully', async () => {
            (notificationApi.registerDeviceToken as jest.Mock).mockResolvedValue({
                success: false,
                error: 'Registration failed',
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            // Should still have token locally even if backend registration fails
            expect(result.current.deviceToken).toBe(mockToken);
        });

        it('should handle FCM initialization failure', async () => {
            (fcmService.initialize as jest.Mock).mockResolvedValue(false);

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            expect(result.current.deviceToken).toBeNull();
            expect(result.current.permissionsGranted).toBe(false);
        });
    });

    describe('Permissions', () => {
        it('should request permissions successfully', async () => {
            (fcmService.requestPermissions as jest.Mock).mockResolvedValue(true);
            (fcmService.getDeviceToken as jest.Mock).mockResolvedValue(mockToken);

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            let permissionResult: boolean = false;
            await act(async () => {
                permissionResult = await result.current.requestPermissions();
            });

            expect(permissionResult).toBe(true);
            expect(result.current.permissionsGranted).toBe(true);
        });

        it('should handle permission denial', async () => {
            (fcmService.requestPermissions as jest.Mock).mockResolvedValue(false);

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            let permissionResult: boolean = true;
            await act(async () => {
                permissionResult = await result.current.requestPermissions();
            });

            expect(permissionResult).toBe(false);
            expect(result.current.permissionsGranted).toBe(false);
        });
    });

    describe('Preferences Management', () => {
        it('should update preferences locally and on backend', async () => {
            (notificationApi.updateNotificationPreferences as jest.Mock).mockResolvedValue({
                success: true,
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.preferences).not.toBeNull();
            });

            const newPrefs = {
                enableTugas: false,
                enableSound: false,
            };

            await act(async () => {
                await result.current.updatePreferences(newPrefs);
            });

            expect(result.current.preferences?.enableTugas).toBe(false);
            expect(result.current.preferences?.enableSound).toBe(false);
            expect(notificationApi.updateNotificationPreferences).toHaveBeenCalledWith(
                mockUser.nim,
                newPrefs
            );
            expect(AsyncStorage.setItem).toHaveBeenCalled();
        });

        it('should throw error when updating preferences without authentication', async () => {
            (useAuth as jest.Mock).mockReturnValue({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            await expect(
                act(async () => {
                    await result.current.updatePreferences({ enableTugas: false });
                })
            ).rejects.toThrow('User not authenticated');
        });
    });

    describe('Notification History', () => {
        it('should load notification history from AsyncStorage', async () => {
            const mockNotifications = [
                {
                    id: 'notif-1',
                    title: 'Test Notification',
                    body: 'Test Body',
                    data: { type: 'tugas', id: 'task-1' },
                    date: new Date(),
                },
            ];

            (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
                if (key === '@notification_history') {
                    return Promise.resolve(JSON.stringify(mockNotifications));
                }
                return Promise.resolve(null);
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.notifications.length).toBe(1);
            });

            expect(result.current.notifications[0].id).toBe('notif-1');
        });

        it('should clear all notifications', async () => {
            (fcmService.dismissAllNotifications as jest.Mock).mockResolvedValue(undefined);
            (fcmService.setBadgeCount as jest.Mock).mockResolvedValue(undefined);

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.isInitializing).toBe(false);
            });

            await act(async () => {
                await result.current.clearNotifications();
            });

            expect(result.current.notifications).toEqual([]);
            expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@notification_history');
            expect(fcmService.dismissAllNotifications).toHaveBeenCalled();
            expect(fcmService.setBadgeCount).toHaveBeenCalledWith(0);
        });

        it('should mark notification as read', async () => {
            const mockNotifications = [
                {
                    id: 'notif-1',
                    title: 'Test',
                    body: 'Body',
                    data: { type: 'tugas', id: 'task-1' },
                    date: new Date(),
                },
            ];

            (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
                if (key === '@notification_history') {
                    return Promise.resolve(JSON.stringify(mockNotifications));
                }
                return Promise.resolve(null);
            });

            (notificationApi.markNotificationAsRead as jest.Mock).mockResolvedValue({
                success: true,
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.notifications.length).toBe(1);
            });

            await act(async () => {
                await result.current.markAsRead('notif-1');
            });

            expect(notificationApi.markNotificationAsRead).toHaveBeenCalledWith(
                mockUser.nim,
                'notif-1'
            );
        });
    });

    describe('Token Refresh', () => {
        it('should refresh token when it changes', async () => {
            const newToken = 'ExponentPushToken[new-token]';
            (fcmService.getDeviceToken as jest.Mock).mockResolvedValue(newToken);
            (notificationApi.updateDeviceToken as jest.Mock).mockResolvedValue({
                success: true,
            });

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.deviceToken).toBe(mockToken);
            });

            await act(async () => {
                await result.current.refreshToken();
            });

            expect(result.current.deviceToken).toBe(newToken);
            expect(notificationApi.updateDeviceToken).toHaveBeenCalledWith(
                mockUser.nim,
                mockToken,
                newToken
            );
        });

        it('should not update if token is the same', async () => {
            (fcmService.getDeviceToken as jest.Mock).mockResolvedValue(mockToken);

            const { result } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.deviceToken).toBe(mockToken);
            });

            await act(async () => {
                await result.current.refreshToken();
            });

            expect(notificationApi.updateDeviceToken).not.toHaveBeenCalled();
        });
    });

    describe('Cleanup on Logout', () => {
        it('should unregister token and cleanup on logout', async () => {
            (notificationApi.unregisterDeviceToken as jest.Mock).mockResolvedValue({
                success: true,
            });

            const { result, rerender } = renderHook(() => useNotifications(), { wrapper });

            await waitFor(() => {
                expect(result.current.deviceToken).toBe(mockToken);
            });

            // Simulate logout
            (useAuth as jest.Mock).mockReturnValue({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });

            rerender({});

            await waitFor(() => {
                expect(notificationApi.unregisterDeviceToken).toHaveBeenCalledWith(
                    mockUser.nim,
                    mockToken
                );
            });

            expect(fcmService.cleanup).toHaveBeenCalled();
        });
    });
});
