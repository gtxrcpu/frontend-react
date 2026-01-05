import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@user_data';

export interface UserProfile {
    nim: string;
    name: string;
    email: string;
    prodi: string;
    alamat: string;
    photoUrl?: string;
    userType: 'mahasiswa' | 'dosen';
    kelasType: 'R' | 'NR';
    notificationTime?: {
        regular: string;
        nonRegular: string;
    };
}

export interface LoginResponse {
    token: string;
    user: UserProfile;
    mustChangePassword: boolean;
}

export interface RegisterRequest {
    nim: string;
    password: string;
    name: string;
    email: string;
    prodi: string;
    alamat: string;
}

/**
 * Get stored auth token
 */
export async function getAuthToken(): Promise<string | null> {
    try {
        return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
        console.warn('Error getting auth token:', error);
        return null;
    }
}

/**
 * Store auth token
 */
export async function setAuthToken(token: string): Promise<void> {
    try {
        await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
        console.warn('Error storing auth token:', error);
    }
}

/**
 * Remove auth token
 */
export async function removeAuthToken(): Promise<void> {
    try {
        await AsyncStorage.removeItem(TOKEN_KEY);
        await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
        console.warn('Error removing auth token:', error);
    }
}

/**
 * Get stored user data
 */
export async function getStoredUser(): Promise<UserProfile | null> {
    try {
        const userData = await AsyncStorage.getItem(USER_KEY);
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.warn('Error getting stored user:', error);
        return null;
    }
}

/**
 * Store user data
 */
export async function setStoredUser(user: UserProfile): Promise<void> {
    try {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (error) {
        console.warn('Error storing user data:', error);
    }
}

/**
 * Register new user
 */
export async function register(data: RegisterRequest): Promise<UserProfile> {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error?.message || 'Registration failed');
        }

        return result.data;
    } catch (error: any) {
        console.warn('Registration error:', error.message);
        throw error;
    }
}

/**
 * Login user
 */
export async function login(nim: string, password: string): Promise<LoginResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nim, password }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error?.message || 'Login failed');
        }

        const loginData: LoginResponse = result.data;

        // Store token and user data
        await setAuthToken(loginData.token);
        await setStoredUser(loginData.user);

        return loginData;
    } catch (error: any) {
        console.warn('Login error:', error.message);
        throw error;
    }
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
    await removeAuthToken();
}

/**
 * Get user profile from backend
 */
export async function getProfile(): Promise<UserProfile> {
    try {
        const token = await getAuthToken();
        if (!token) {
            throw new Error('No auth token found');
        }

        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                // Token expired, logout
                await removeAuthToken();
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(result.error?.message || 'Failed to get profile');
        }

        return result.data;
    } catch (error: any) {
        console.warn('Get profile error:', error.message);
        throw error;
    }
}

/**
 * Update user profile
 */
export async function updateProfile(updates: {
    name?: string;
    email?: string;
    alamat?: string;
    photoUrl?: string;
    userType?: 'mahasiswa' | 'dosen';
    kelasType?: 'R' | 'NR';
    notificationTime?: {
        regular: string;
        nonRegular: string;
    };
}): Promise<void> {
    try {
        const token = await getAuthToken();
        if (!token) {
            throw new Error('No auth token found');
        }

        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
        });

        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                await removeAuthToken();
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(result.error?.message || 'Failed to update profile');
        }

        // Update stored user data
        const currentUser = await getStoredUser();
        if (currentUser) {
            await setStoredUser({ ...currentUser, ...updates });
        }
    } catch (error: any) {
        console.warn('Update profile error:', error.message);
        throw error;
    }
}

/**
 * Change password
 */
export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
        const token = await getAuthToken();
        if (!token) {
            throw new Error('No auth token found');
        }

        const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ oldPassword, newPassword }),
        });

        const result = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                await removeAuthToken();
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(result.error?.message || 'Failed to change password');
        }
    } catch (error: any) {
        console.warn('Change password error:', error.message);
        throw error;
    }
}
