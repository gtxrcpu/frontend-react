import { notificationApi, NotificationPreferences } from '../notificationApi';
import { DeviceInfo } from '../fcmService';

// Mock fetch
global.fetch = jest.fn();

describe('NotificationAPI', () => {
    const mockNim = '2024010101';
    const mockToken = 'ExponentPushToken[test-token]';
    const mockDeviceInfo: DeviceInfo = {
        platform: 'android',
        deviceName: 'Test Device',
        osVersion: '13',
        appVersion: '1.0.0',
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (global.fetch as jest.Mock).mockClear();
    });

    describe('registerDeviceToken', () => {
        it('should register device token successfully', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    message: 'Token registered successfully',
                }),
            });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/notifications/register-token'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({
                        nim: mockNim,
                        token: mockToken,
                        deviceInfo: mockDeviceInfo,
                    }),
                })
            );
        });

        it('should handle registration errors', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 400,
                json: async () => ({
                    success: false,
                    error: 'Invalid token format',
                }),
            });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(false);
            expect(result.error).toBe('Invalid token format');
        });

        it('should include auth token in headers when set', async () => {
            const authToken = 'jwt-token-123';
            notificationApi.setAuthToken(authToken);

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({ success: true }),
            });

            await notificationApi.registerDeviceToken(mockNim, mockToken, mockDeviceInfo);

            expect(global.fetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    headers: expect.objectContaining({
                        'Authorization': `Bearer ${authToken}`,
                    }),
                })
            );

            notificationApi.clearAuthToken();
        });
    });

    describe('unregisterDeviceToken', () => {
        it('should unregister device token successfully', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    message: 'Token unregistered successfully',
                }),
            });

            const result = await notificationApi.unregisterDeviceToken(mockNim, mockToken);

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/notifications/unregister-token'),
                expect.objectContaining({
                    method: 'DELETE',
                })
            );
        });
    });

    describe('updateDeviceToken', () => {
        it('should update device token successfully', async () => {
            const oldToken = 'ExponentPushToken[old-token]';
            const newToken = 'ExponentPushToken[new-token]';

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    message: 'Token updated successfully',
                }),
            });

            const result = await notificationApi.updateDeviceToken(mockNim, oldToken, newToken);

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining('/notifications/update-token'),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({
                        nim: mockNim,
                        oldToken,
                        newToken,
                    }),
                })
            );
        });
    });

    describe('getNotificationPreferences', () => {
        it('should fetch notification preferences successfully', async () => {
            const mockPreferences: NotificationPreferences = {
                nim: mockNim,
                enableTugas: true,
                enableMessageDosen: true,
                enableMessageAkademik: true,
                enableSound: true,
                enableVibration: true,
                quietHoursEnabled: false,
            };

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    data: mockPreferences,
                }),
            });

            const result = await notificationApi.getNotificationPreferences(mockNim);

            expect(result.success).toBe(true);
            expect(result.data).toEqual(mockPreferences);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/preferences/${mockNim}`),
                expect.objectContaining({
                    method: 'GET',
                })
            );
        });

        it('should handle 404 when preferences not found', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 404,
                json: async () => ({}),
            });

            const result = await notificationApi.getNotificationPreferences(mockNim);

            expect(result.success).toBe(false);
            expect(result.error).toBe('Resource not found.');
        });
    });

    describe('updateNotificationPreferences', () => {
        it('should update notification preferences successfully', async () => {
            const preferences: Partial<NotificationPreferences> = {
                enableTugas: false,
                enableSound: false,
            };

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    message: 'Preferences updated successfully',
                }),
            });

            const result = await notificationApi.updateNotificationPreferences(
                mockNim,
                preferences
            );

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/preferences/${mockNim}`),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify(preferences),
                })
            );
        });
    });

    describe('Error Handling', () => {
        it('should handle 401 unauthorized errors', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 401,
                json: async () => ({}),
            });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(false);
            expect(result.error).toBe('Unauthorized. Please login again.');
        });

        it('should handle 403 forbidden errors', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 403,
                json: async () => ({}),
            });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(false);
            expect(result.error).toBe('Access forbidden.');
        });

        it('should handle 500 server errors', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                status: 500,
                json: async () => ({}),
            });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(false);
            expect(result.error).toBe('Server error. Please try again later.');
        });

        it('should retry on 429 rate limit errors', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: false,
                    status: 429,
                    json: async () => ({}),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    status: 200,
                    json: async () => ({ success: true }),
                });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledTimes(2);
        });

        it('should handle network errors with retry', async () => {
            (global.fetch as jest.Mock)
                .mockRejectedValueOnce(new Error('Network error'))
                .mockResolvedValueOnce({
                    ok: true,
                    status: 200,
                    json: async () => ({ success: true }),
                });

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledTimes(2);
        });

        it('should fail after max retries on network errors', async () => {
            (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

            const result = await notificationApi.registerDeviceToken(
                mockNim,
                mockToken,
                mockDeviceInfo
            );

            expect(result.success).toBe(false);
            expect(result.error).toContain('Network error');
            expect(global.fetch).toHaveBeenCalledTimes(4); // Initial + 3 retries
        });
    });

    describe('testConnection', () => {
        it('should return true when connection is successful', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({ success: true }),
            });

            const result = await notificationApi.testConnection();

            expect(result).toBe(true);
        });

        it('should return false when connection fails', async () => {
            (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Connection failed'));

            const result = await notificationApi.testConnection();

            expect(result).toBe(false);
        });
    });

    describe('getNotificationHistory', () => {
        it('should fetch notification history with default limit', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    data: [],
                }),
            });

            await notificationApi.getNotificationHistory(mockNim);

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/history/${mockNim}?limit=50`),
                expect.any(Object)
            );
        });

        it('should fetch notification history with custom limit', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                    data: [],
                }),
            });

            await notificationApi.getNotificationHistory(mockNim, 20);

            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/history/${mockNim}?limit=20`),
                expect.any(Object)
            );
        });
    });

    describe('markNotificationAsRead', () => {
        it('should mark notification as read', async () => {
            const notificationId = 'notif-123';

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                }),
            });

            const result = await notificationApi.markNotificationAsRead(mockNim, notificationId);

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/${notificationId}/read`),
                expect.objectContaining({
                    method: 'PUT',
                })
            );
        });
    });

    describe('reportDeliveryStatus', () => {
        it('should report delivery status', async () => {
            const notificationId = 'notif-456';

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                }),
            });

            const result = await notificationApi.reportDeliveryStatus(notificationId, 'delivered');

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/${notificationId}/status`),
                expect.objectContaining({
                    method: 'PUT',
                    body: JSON.stringify({ status: 'delivered' }),
                })
            );
        });
    });

    describe('reportNotificationTap', () => {
        it('should report notification tap event', async () => {
            const notificationId = 'notif-789';

            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    success: true,
                }),
            });

            const result = await notificationApi.reportNotificationTap(notificationId, mockNim);

            expect(result.success).toBe(true);
            expect(global.fetch).toHaveBeenCalledWith(
                expect.stringContaining(`/notifications/${notificationId}/tap`),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ nim: mockNim }),
                })
            );
        });
    });

    describe('Auth Token Management', () => {
        it('should set and clear auth token', () => {
            const token = 'test-jwt-token';

            notificationApi.setAuthToken(token);
            // Token is set internally, we can't directly test it
            // but we can verify it's used in requests

            notificationApi.clearAuthToken();
            // Token is cleared
        });
    });
});
