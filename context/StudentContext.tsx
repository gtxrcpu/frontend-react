import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import {
    getProfileRealtime,
    updateProfile as firebaseUpdateProfile,
    updateProfilePhoto as firebaseUpdateProfilePhoto,
    initializeProfile,
    StudentProfile,
} from '../services/firebaseProfileService';

// Re-export as StudentData for backward compatibility
export type StudentData = StudentProfile;

interface StudentContextType {
    studentData: StudentData | null;
    updateStudentData: (data: Partial<StudentData>) => Promise<void>;
    updateProfilePhoto: (uri: string) => Promise<void>;
    isLoading: boolean;
}

const StudentContext = createContext<StudentContextType | undefined>(undefined);

const defaultStudentData: StudentData = {
    nama: 'Bentar Ramadihan',
    nim: '2024010101',
    prodi: 'Teknik Informatika',
    fakultas: 'Fakultas Sains dan Teknologi',
    angkatan: '2024',
    email: 'bentar.ramadihan@student.university.ac.id',
    telepon: '+62 812-3456-7890',
    alamat: 'Jl. Merdeka No. 123, Jakarta Selatan, DKI Jakarta 12345',
    aktifKuliah: true,
    notifikasiAkademik: true,
    interests: {
        programming: true,
        design: false,
        olahraga: true,
        musik: false,
    },
};

export function StudentProvider({ children }: { children: ReactNode }) {
    const [studentData, setStudentData] = useState<StudentData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    // Setup real-time listener for profile
    useEffect(() => {
        if (!user?.nim) {
            setIsLoading(false);
            setStudentData(null);
            return;
        }

        setIsLoading(true);
        
        // Set default data immediately as fallback
        const fallbackData = {
            ...defaultStudentData,
            nim: user.nim,
            nama: user.name || defaultStudentData.nama,
        };

        // Timeout to use default data if Firebase doesn't respond quickly
        const timeoutId = setTimeout(() => {
            console.log('StudentContext: Using default data (Firebase timeout)');
            setStudentData(fallbackData);
            setIsLoading(false);
        }, 2000); // 2 second timeout

        // Subscribe to real-time profile updates
        const unsubscribe = getProfileRealtime(user.nim, async (profile) => {
            clearTimeout(timeoutId); // Clear timeout if we get data
            
            if (!profile) {
                // Try to initialize profile with default data
                try {
                    await initializeProfile(user.nim, fallbackData);
                    // Listener will pick up the new data
                } catch (error: any) {
                    // Silently handle all errors in development
                    console.warn('Firestore not available. Using local data.');
                    // Use default data when Firebase is not available
                    setStudentData(fallbackData);
                    setIsLoading(false);
                }
            } else {
                setStudentData(profile);
                setIsLoading(false);
            }
        });

        // Cleanup listener on unmount
        return () => {
            clearTimeout(timeoutId);
            unsubscribe();
        };
    }, [user?.nim, user?.name]);

    const updateStudentData = async (data: Partial<StudentData>) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        try {
            await firebaseUpdateProfile(user.nim, data);
            // Real-time listener will update the UI automatically
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    };

    const updateProfilePhoto = async (uri: string) => {
        if (!user?.nim) {
            throw new Error('User not logged in');
        }

        try {
            await firebaseUpdateProfilePhoto(user.nim, uri);
            // Real-time listener will update the UI automatically
        } catch (error) {
            console.error('Error updating profile photo:', error);
            throw error;
        }
    };

    return (
        <StudentContext.Provider value={{ studentData, updateStudentData, updateProfilePhoto, isLoading }}>
            {children}
        </StudentContext.Provider>
    );
}

export function useStudent() {
    const context = useContext(StudentContext);
    if (context === undefined) {
        throw new Error('useStudent must be used within a StudentProvider');
    }
    return context;
}
