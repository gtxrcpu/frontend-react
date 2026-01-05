import { fcmService, FCMNotification } from '../fcmService';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Mock expo-notifications
jest.mock('expo-notifications');
jest.mock('expo-device');
jest.mock('expo-constants', () => ({
    expoConfig: {
        version: '1.0.0',
        extra: {
            eas: {
                projectId: 'test-project-id'
            }
        }
    }
}));

describe('FCMService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Reset device mock
        (Device.isDevice as any) = true;
    });

    describe('initialize', () => {
        it('should initialize successfully on physical device with permissions', async () => {
            // Mock permissions granted
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'granted'
            });

            // Mock token retrieval
            (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
                data: 'ExponentPushToken[test-token-123]'
            });

            // Mock Android channel setup
            (Notifications.setNotificationChannelAsync as jest.Mock).mockResolvedValue(undefined);

            const result = await fcmService.initialize();

            expect(result).toBe(true);
            expect(Notifications.getPermissionsAsync).toHaveBeenCalled();
            expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalled();
        });

        it('should return false when not on physical device', async () => {
            (Device.isDevice as any) = false;

            const result = await fcmService.initialize();

            expect(result).toBe(false);
        });

        it('should return false when permissions are denied', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'denied'
            });
            (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'denied'
            });

            const result = await fcmService.initialize();

            expect(result).toBe(false);
        });

        it('should handle initialization errors gracefully', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockRejectedValue(
                new Error('Permission error')
            );

            const result = await fcmService.initialize();

            expect(result).toBe(false);
        });
    });

    describe('requestPermissions', () => {
        it('should return true when permissions are already granted', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'granted'
            });

            const result = await fcmService.requestPermissions();

            expect(result).toBe(true);
            expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
        });

        it('should request permissions when not granted', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'undetermined'
            });
            (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'granted'
            });

            const result = await fcmService.requestPermissions();

            expect(result).toBe(true);
            expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
        });

        it('should return false when user denies permissions', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'undetermined'
            });
            (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'denied'
            });

            const result = await fcmService.requestPermissions();

            expect(result).toBe(false);
        });

        it('should handle permission request errors', async () => {
            (Notifications.getPermissionsAsync as jest.Mock).mockRejectedValue(
                new Error('Permission API error')
            );

            const result = await fcmService.requestPermissions();

            expect(result).toBe(false);
        });
    });

    describe('getDeviceToken', () => {
        it('should retrieve device token successfully', async () => {
            const mockToken = 'ExponentPushToken[test-token-456]';
            (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
                data: mockToken
            });

            const token = await fcmService.getDeviceToken();

            expect(token).toBe(mockToken);
            expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({
                projectId: 'test-project-id'
            });
        });

        it('should return null when token retrieval fails', async () => {
            (Notifications.getExpoPushTokenAsync as jest.Mock).mockRejectedValue(
                new Error('Token error')
            );

            const token = await fcmService.getDeviceToken();

            expect(token).toBeNull();
        });

        it('should retry token retrieval with exponential backoff', async () => {
            // First call fails, second succeeds
            (Notifications.getExpoPushTokenAsync as jest.Mock)
                .mockRejectedValueOnce(new Error('Network error'))
                .mockResolvedValueOnce({ data: 'ExponentPushToken[retry-token]' });

            const token = await fcmService.getDeviceToken();

            expect(token).toBe('ExponentPushToken[retry-token]');
            expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledTimes(2);
        });
    });

    describe('getCurrentToken', () => {
        it('should return null before initialization', () => {
            const token = fcmService.getCurrentToken();
            expect(token).toBeNull();
        });

        it('should return cached token after initialization', async () => {
            const mockToken = 'ExponentPushToken[cached-token]';
            (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
                status: 'granted'
            });
            (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
                data: mockToken
            });
            (Notifications.setNotificationChannelAsync as jest.Mock).mockResolvedValue(undefined);

            await fcmService.initialize();
            const token = fcmService.getCurrentToken();

            expect(token).toBe(mockToken);
        });
    });

    describe('onNotificationReceived', () => {
        it('should register notification received handler', () => {
            const mockHandler = jest.fn();
            const mockSubscription = { remove: jest.fn() };

            (Notifications.addNotificationReceivedListener as jest.Mock).mockReturnValue(
                mockSubscription
            );

            fcmService.onNotificationReceived(mockHandler);

            expect(Notifications.addNotificationReceivedListener).toHaveBeenCalled();
        });

        it('should call handler with formatted notification', () => {
            const mockHandler = jest.fn();
            let registeredCallback: any;

            (Notifications.addNotificationReceivedListener as jest.Mock).mockImplementation(
                (callback) => {
                    registeredCallback = callback;
                    return { remove: jest.fn() };
                }
            );

            fcmService.onNotificationReceived(mockHandler);

            // Simulate notification received
            const mockNotification = {
                request: {
                    identifier: 'notif-123',
                    content: {
                        title: 'Test Notification',
                        body: 'Test Body',
                        data: {
                            type: 'tugas',
                            id: 'task-456',
                            screen: 'TugasDetail'
                        }
                    }
                },
                date: Date.now()
            };

            registeredCallback(mockNotification);

            expect(mockHandler).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'notif-123',
                    title: 'Test Notification',
                    body: 'Test Body',
                    data: {
                        type: 'tugas',
                        id: 'task-456',
                        screen: 'TugasDetail'
                    }
                })
            );
        });

        it('should handle errors in notification handler gracefully', () => {
            const mockHandler = jest.fn();
            let registeredCallback: any;

            (Notifications.addNotificationReceivedListener as jest.Mock).mockImplementation(
                (callback) => {
                    registeredCallback = callback;
                    return { remove: jest.fn() };
                }
            );

            fcmService.onNotificationReceived(mockHandler);

            // Simulate notification with invalid data
            const invalidNotification = {
                request: {
                    identifier: 'notif-invalid',
                    content: null
                },
                date: Date.now()
            };

            // Should not throw
            expect(() => registeredCallback(invalidNotification)).not.toThrow();
        });
    });

    describe('onNotificationTapped', () => {
        it('should register notification tap handler', () => {
            const mockHandler = jest.fn();
            const mockSubscription = { remove: jest.fn() };

            (Notifications.addNotificationResponseReceivedListener as jest.Mock).mockReturnValue(
                mockSubscription
            );

            fcmService.onNotificationTapped(mockHandler);

            expect(Notifications.addNotificationResponseReceivedListener).toHaveBeenCalled();
        });

        it('should call handler when notification is tapped', () => {
            const mockHandler = jest.fn();
            let registeredCallback: any;

            (Notifications.addNotificationResponseReceivedListener as jest.Mock).mockImplementation(
                (callback) => {
                    registeredCallback = callback;
                    return { remove: jest.fn() };
                }
            );

            fcmService.onNotificationTapped(mockHandler);

            // Simulate notification tap
            const mockResponse = {
                notification: {
                    request: {
                        identifier: 'notif-789',
                        content: {
                            title: 'Tapped Notification',
                            body: 'Tap Body',
                            data: {
                                type: 'message_dosen',
                                id: 'msg-123'
                            }
                        }
                    },
                    date: Date.now()
                },
                actionIdentifier: 'default'
            };

            registeredCallback(mockResponse);

            expect(mockHandler).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'notif-789',
                    title: 'Tapped Notification',
                    body: 'Tap Body',
                    data: {
                        type: 'message_dosen',
                        id: 'msg-123'
                    }
                })
            );
        });
    });

    describe('getDeviceInfo', () => {
        it('should return device information', () => {
            (Device.deviceName as any) = 'Test Device';
            (Device.osVersion as any) = '14.0';

            const deviceInfo = fcmService.getDeviceInfo();

            expect(deviceInfo).toEqual({
                platform: expect.any(String),
                deviceName: 'Test Device',
                osVersion: '14.0',
                appVersion: '1.0.0'
            });
        });

        it('should handle missing device information', () => {
            (Device.deviceName as any) = null;
            (Device.osVersion as any) = null;

            const deviceInfo = fcmService.getDeviceInfo();

            expect(deviceInfo.deviceName).toBe('Unknown Device');
            expect(deviceInfo.osVersion).toBe('Unknown');
        });
    });

    describe('cleanup', () => {
        it('should remove all listeners', () => {
            const mockSubscription = { remove: jest.fn() };

            (Notifications.addNotificationReceivedListener as jest.Mock).mockReturnValue(
                mockSubscription
            );
            (Notifications.addNotificationResponseReceivedListener as jest.Mock).mockReturnValue(
                mockSubscription
            );

            fcmService.onNotificationReceived(jest.fn());
            fcmService.onNotificationTapped(jest.fn());

            (Notifications.removeNotificationSubscription as jest.Mock).mockImplementation(() => {});

            fcmService.cleanup();

            expect(Notifications.removeNotificationSubscription).toHaveBeenCalledTimes(2);
        });
    });

    describe('dismissAllNotifications', () => {
        it('should dismiss all notifications', async () => {
            (Notifications.dismissAllNotificationsAsync as jest.Mock).mockResolvedValue(undefined);

            await fcmService.dismissAllNotifications();

            expect(Notifications.dismissAllNotificationsAsync).toHaveBeenCalled();
        });

        it('should handle dismiss errors gracefully', async () => {
            (Notifications.dismissAllNotificationsAsync as jest.Mock).mockRejectedValue(
                new Error('Dismiss error')
            );

            await expect(fcmService.dismissAllNotifications()).resolves.not.toThrow();
        });
    });

    describe('setBadgeCount', () => {
        it('should set badge count', async () => {
            (Notifications.setBadgeCountAsync as jest.Mock).mockResolvedValue(undefined);

            await fcmService.setBadgeCount(5);

            expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(5);
        });

        it('should handle badge count errors', async () => {
            (Notifications.setBadgeCountAsync as jest.Mock).mockRejectedValue(
                new Error('Badge error')
            );

            await expect(fcmService.setBadgeCount(3)).resolves.not.toThrow();
        });
    });

    describe('getBadgeCount', () => {
        it('should get badge count', async () => {
            (Notifications.getBadgeCountAsync as jest.Mock).mockResolvedValue(7);

            const count = await fcmService.getBadgeCount();

            expect(count).toBe(7);
        });

        it('should return 0 on error', async () => {
            (Notifications.getBadgeCountAsync as jest.Mock).mockRejectedValue(
                new Error('Badge error')
            );

            const count = await fcmService.getBadgeCount();

            expect(count).toBe(0);
        });
    });
});
