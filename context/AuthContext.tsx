import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as authApi from '../services/authApi';

export interface User {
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

interface AuthContextType {
    isAuthenticated: boolean;
    user: User | null;
    isLoading: boolean;
    mustChangePassword: boolean;
    login: (nim: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [mustChangePassword, setMustChangePassword] = useState(false);

    // Check auth status on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = await authApi.getAuthToken();
            const userData = await authApi.getStoredUser();

            if (token && userData) {
                setUser(userData);
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.warn('Failed to check auth:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (nim: string, password: string): Promise<boolean> => {
        try {
            const result = await authApi.login(nim, password);
            
            setUser(result.user);
            setIsAuthenticated(true);
            setMustChangePassword(result.mustChangePassword);
            
            return true;
        } catch (error: any) {
            console.warn('Login failed:', error.message);
            return false;
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
            setUser(null);
            setIsAuthenticated(false);
            setMustChangePassword(false);
        } catch (error) {
            console.warn('Logout failed:', error);
        }
    };

    const refreshProfile = async () => {
        try {
            const profile = await authApi.getProfile();
            setUser(profile);
            await authApi.setStoredUser(profile);
            // Reset mustChangePassword flag after profile refresh
            setMustChangePassword(false);
        } catch (error) {
            console.warn('Failed to refresh profile:', error);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            isAuthenticated, 
            user, 
            isLoading, 
            mustChangePassword,
            login, 
            logout,
            refreshProfile 
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
