import { DeviceInfo } from './fcmService';

// API Base URL - should be configured via environment variables
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface NotificationPreferences {
    nim: string;
    enableTugas: boolean;
    enableMessageDosen: boolean;
    enableMessageAkademik: boolean;
    enableSound: boolean;
    enableVibration: boolean;
    quietHoursEnabled: boolean;
    quietHoursStart?: string;
    quietHoursEnd?: string;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

class NotificationAPI {
    private baseUrl: string;
    private authToken: string | null = null;
    private retryCount = 0;
    private maxRetries = 3;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    /**
     * Set authentication token for API requests
     * @param token - JWT or auth token
     */
    setAuthToken(token: string): void {
        this.authToken = token;
    }

    /**
     * Clear authentication token
     */
    clearAuthToken(): void {
        this.authToken = null;
    }

    /**
     * Make HTTP request with error handling and retry logic
     * @param endpoint - API endpoint
     * @param options - Fetch options
     * @returns Promise<ApiResponse>
     */
    private async request<T = any>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const url = `${this.baseUrl}${endpoint}`;
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
        };

        // Add auth token if available
        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers,
            });

            // Handle different status codes
            if (response.status === 401) {
                return {
                    success: false,
                    error: 'Unauthorized. Please login again.',
                };
            }

            if (response.status === 403) {
                return {
                    success: false,
                    error: 'Access forbidden.',
                };
            }

            if (response.status === 404) {
                return {
                    success: false,
                    error: 'Resource not found.',
                };
            }

            if (response.status === 429) {
                // Rate limited - retry after delay
                if (this.retryCount < this.maxRetries) {
                    this.retryCount++;
                    const delay = 1000 * Math.pow(2, this.retryCount);
                    console.log(`Rate limited. Retrying in ${delay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    return this.request<T>(endpoint, options);
                }
                return {
                    success: false,
                    error: 'Too many requests. Please try again later.',
                };
            }

            if (response.status >= 500) {
                return {
                    success: false,
                    error: 'Server error. Please try again later.',
                };
            }

            // Parse response
            const data = await response.json();

            // Reset retry count on success
            this.retryCount = 0;

            if (!response.ok) {
                return {
                    success: false,
                    error: data.message || data.error || 'Request failed',
                };
            }

            return {
                success: true,
                data: data.data || data,
                message: data.message,
            };
        } catch (error: any) {
            // Silently handle network errors in development
            console.warn('API Request Error (development mode):', error?.message || 'Network request failed');

            // Network error - retry with exponential backoff
            if (this.retryCount < this.maxRetries) {
                this.retryCount++;
                const delay = 1000 * Math.pow(2, this.retryCount);
                console.log(`Network error. Retrying in ${delay}ms... (${this.retryCount}/${this.maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
                return this.request<T>(endpoint, options);
            }

            return {
                success: false,
                error: error instanceof Error ? error.message : 'Network error. Please check your connection.',
            };
        }
    }

    /**
     * Register device token with backend
     * @param nim - Student NIM
     * @param token - FCM device token
     * @param deviceInfo - Device information
     * @returns Promise<ApiResponse>
     */
    async registerDeviceToken(
        nim: string,
        token: string,
        deviceInfo: DeviceInfo
    ): Promise<ApiResponse> {
        return this.request('/notifications/register-token', {
            method: 'POST',
            body: JSON.stringify({
                nim,
                token,
                deviceInfo,
            }),
        });
    }

    /**
     * Unregister device token from backend
     * @param nim - Student NIM
     * @param token - FCM device token
     * @returns Promise<ApiResponse>
     */
    async unregisterDeviceToken(nim: string, token: string): Promise<ApiResponse> {
        return this.request('/notifications/unregister-token', {
            method: 'DELETE',
            body: JSON.stringify({
                nim,
                token,
            }),
        });
    }

    /**
     * Update device token on backend
     * @param nim - Student NIM
     * @param oldToken - Old FCM device token
     * @param newToken - New FCM device token
     * @returns Promise<ApiResponse>
     */
    async updateDeviceToken(
        nim: string,
        oldToken: string,
        newToken: string
    ): Promise<ApiResponse> {
        return this.request('/notifications/update-token', {
            method: 'PUT',
            body: JSON.stringify({
                nim,
                oldToken,
                newToken,
            }),
        });
    }

    /**
     * Get notification preferences for a student
     * @param nim - Student NIM
     * @returns Promise<ApiResponse<NotificationPreferences>>
     */
    async getNotificationPreferences(nim: string): Promise<ApiResponse<NotificationPreferences>> {
        return this.request<NotificationPreferences>(`/notifications/preferences/${nim}`, {
            method: 'GET',
        });
    }

    /**
     * Update notification preferences for a student
     * @param nim - Student NIM
     * @param preferences - Notification preferences
     * @returns Promise<ApiResponse>
     */
    async updateNotificationPreferences(
        nim: string,
        preferences: Partial<NotificationPreferences>
    ): Promise<ApiResponse> {
        return this.request(`/notifications/preferences/${nim}`, {
            method: 'PUT',
            body: JSON.stringify(preferences),
        });
    }

    /**
     * Test connection to backend API
     * @returns Promise<boolean>
     */
    async testConnection(): Promise<boolean> {
        try {
            const response = await this.request('/health', {
                method: 'GET',
            });
            return response.success;
        } catch (error) {
            console.error('Connection test failed:', error);
            return false;
        }
    }

    /**
     * Get notification history for a student
     * @param nim - Student NIM
     * @param limit - Number of notifications to fetch
     * @returns Promise<ApiResponse>
     */
    async getNotificationHistory(nim: string, limit: number = 50): Promise<ApiResponse> {
        return this.request(`/notifications/history/${nim}?limit=${limit}`, {
            method: 'GET',
        });
    }

    /**
     * Mark notification as read
     * @param nim - Student NIM
     * @param notificationId - Notification ID
     * @returns Promise<ApiResponse>
     */
    async markNotificationAsRead(nim: string, notificationId: string): Promise<ApiResponse> {
        return this.request(`/notifications/${notificationId}/read`, {
            method: 'PUT',
            body: JSON.stringify({ nim }),
        });
    }

    /**
     * Mark all notifications as read
     * @param nim - Student NIM
     * @returns Promise<ApiResponse>
     */
    async markAllNotificationsAsRead(nim: string): Promise<ApiResponse> {
        return this.request(`/notifications/read-all`, {
            method: 'PUT',
            body: JSON.stringify({ nim }),
        });
    }

    /**
     * Report notification delivery status
     * @param notificationId - Notification ID
     * @param status - Delivery status
     * @returns Promise<ApiResponse>
     */
    async reportDeliveryStatus(
        notificationId: string,
        status: 'delivered' | 'failed'
    ): Promise<ApiResponse> {
        return this.request(`/notifications/${notificationId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    }

    /**
     * Report notification tap/open event
     * @param notificationId - Notification ID
     * @param nim - Student NIM
     * @returns Promise<ApiResponse>
     */
    async reportNotificationTap(notificationId: string, nim: string): Promise<ApiResponse> {
        return this.request(`/notifications/${notificationId}/tap`, {
            method: 'POST',
            body: JSON.stringify({ nim }),
        });
    }
}

// Export singleton instance
export const notificationApi = new NotificationAPI();
export default notificationApi;
