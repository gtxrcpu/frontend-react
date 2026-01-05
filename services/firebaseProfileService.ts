import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    onSnapshot,
    Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface StudentProfile {
    nama: string;
    nim: string;
    prodi: string;
    fakultas: string;
    angkatan: string;
    email: string;
    telepon: string;
    alamat: string;
    aktifKuliah: boolean;
    notifikasiAkademik: boolean;
    profilePhotoUri?: string;
    interests: {
        programming: boolean;
        design: boolean;
        olahraga: boolean;
        musik: boolean;
    };
    updatedAt?: string;
}

// Real-time listener for student profile
export const getProfileRealtime = (
    nim: string,
    callback: (profile: StudentProfile | null) => void
): Unsubscribe => {
    const profileRef = doc(db, `students/${nim}/profile/data`);

    return onSnapshot(profileRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.data() as StudentProfile);
        } else {
            callback(null);
        }
    }, (error) => {
        // Silently handle all errors in development
        if (error.code === 'permission-denied') {
            console.warn('Firestore permissions not configured. Using local data. See FIRESTORE_SETUP.md');
        } else {
            console.warn('Error in profile real-time listener:', error.message || error);
        }
        callback(null);
    });
};

// Get profile (one-time fetch)
export const getProfile = async (nim: string): Promise<StudentProfile | null> => {
    try {
        const profileRef = doc(db, `students/${nim}/profile/data`);
        const snapshot = await getDoc(profileRef);

        if (snapshot.exists()) {
            return snapshot.data() as StudentProfile;
        }
        return null;
    } catch (error: any) {
        console.warn('Error fetching profile:', error?.message || error);
        return null; // Return null instead of throwing
    }
};

// Initialize profile with default data
export const initializeProfile = async (
    nim: string,
    defaultData: StudentProfile
): Promise<void> => {
    try {
        const profileRef = doc(db, `students/${nim}/profile/data`);

        await setDoc(profileRef, {
            ...defaultData,
            updatedAt: new Date().toISOString(),
        });

        console.log('Profile initialized successfully');
    } catch (error: any) {
        // Silently handle all errors in development
        if (error?.code === 'permission-denied') {
            console.warn('Firestore permissions not configured. Using local data. See FIRESTORE_SETUP.md');
        } else {
            console.warn('Error initializing profile:', error?.message || error);
        }
        // Don't throw error in development mode - allow app to continue
        console.warn('Continuing with local data only');
    }
};

// Update profile
export const updateProfile = async (
    nim: string,
    updates: Partial<StudentProfile>
): Promise<void> => {
    try {
        const profileRef = doc(db, `students/${nim}/profile/data`);

        await updateDoc(profileRef, {
            ...updates,
            updatedAt: new Date().toISOString(),
        });

        console.log('Profile updated successfully');
    } catch (error: any) {
        console.warn('Error updating profile:', error?.message || error);
        throw error;
    }
};

// Update profile photo
export const updateProfilePhoto = async (
    nim: string,
    photoUri: string
): Promise<void> => {
    await updateProfile(nim, { profilePhotoUri: photoUri });
};
