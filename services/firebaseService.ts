import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Course {
    id: string;
    kode: string;
    nama: string;
    sks: number;
    nilai: string;
    mutu: number;
}

export interface KHSData {
    semester: string;
    courses: Course[];
}

// Get KHS data for a specific student and semester
export const getKHSData = async (nim: string, semester: string): Promise<Course[]> => {
    try {
        const coursesRef = collection(db, `students/${nim}/khs/${semester}/courses`);
        const snapshot = await getDocs(coursesRef);

        const courses: Course[] = [];
        snapshot.forEach((doc) => {
            courses.push({
                id: doc.id,
                ...doc.data(),
            } as Course);
        });

        return courses;
    } catch (error: any) {
        console.warn('Error fetching KHS data:', error?.message || error);
        return []; // Return empty array instead of throwing
    }
};

// Add a course to KHS
export const addKHSCourse = async (
    nim: string,
    semester: string,
    course: Omit<Course, 'id'>
): Promise<string> => {
    try {
        const courseId = `${course.kode}_${Date.now()}`;
        const courseRef = doc(db, `students/${nim}/khs/${semester}/courses`, courseId);

        await setDoc(courseRef, course);
        return courseId;
    } catch (error: any) {
        console.warn('Error adding course:', error?.message || error);
        throw error;
    }
};

// Update a course
export const updateKHSCourse = async (
    nim: string,
    semester: string,
    courseId: string,
    updates: Partial<Omit<Course, 'id'>>
): Promise<void> => {
    try {
        const courseRef = doc(db, `students/${nim}/khs/${semester}/courses`, courseId);
        await updateDoc(courseRef, updates);
    } catch (error: any) {
        console.warn('Error updating course:', error?.message || error);
        throw error;
    }
};

// Delete a course
export const deleteKHSCourse = async (
    nim: string,
    semester: string,
    courseId: string
): Promise<void> => {
    try {
        const courseRef = doc(db, `students/${nim}/khs/${semester}/courses`, courseId);
        await deleteDoc(courseRef);
    } catch (error: any) {
        console.warn('Error deleting course:', error?.message || error);
        throw error;
    }
};

// Real-time listener for KHS data
export const subscribeToKHSData = (
    nim: string,
    semester: string,
    callback: (courses: Course[]) => void
): Unsubscribe => {
    const coursesRef = collection(db, `students/${nim}/khs/${semester}/courses`);

    return onSnapshot(coursesRef, (snapshot) => {
        const courses: Course[] = [];
        snapshot.forEach((doc) => {
            courses.push({
                id: doc.id,
                ...doc.data(),
            } as Course);
        });
        callback(courses);
    }, (error) => {
        // Silently handle all errors in development
        if (error.code === 'permission-denied') {
            console.warn('Firestore permissions not configured. Using local data. See FIRESTORE_SETUP.md');
        } else {
            console.warn('Error in real-time listener:', error.message || error);
        }
        callback([]);
    });
};

// Initialize sample KHS data for a student (for testing)
export const initializeSampleKHSData = async (nim: string): Promise<void> => {
    const semester = '2024-1';
    const sampleCourses: Omit<Course, 'id'>[] = [
        {
            kode: 'TIF101',
            nama: 'Pemrograman Mobile',
            sks: 3,
            nilai: 'A',
            mutu: 4.0,
        },
        {
            kode: 'TIF102',
            nama: 'Basis Data',
            sks: 3,
            nilai: 'A-',
            mutu: 3.7,
        },
        {
            kode: 'TIF103',
            nama: 'Jaringan Komputer',
            sks: 3,
            nilai: 'B+',
            mutu: 3.3,
        },
        {
            kode: 'TIF104',
            nama: 'Sistem Operasi',
            sks: 3,
            nilai: 'A',
            mutu: 4.0,
        },
        {
            kode: 'TIF105',
            nama: 'Rekayasa Perangkat Lunak',
            sks: 3,
            nilai: 'A-',
            mutu: 3.7,
        },
    ];

    try {
        for (const course of sampleCourses) {
            await addKHSCourse(nim, semester, course);
        }
        console.log('Sample KHS data initialized successfully');
    } catch (error: any) {
        console.warn('Error initializing sample data:', error?.message || error);
        throw error;
    }
};
