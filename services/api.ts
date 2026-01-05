import { mockKHSData, mockPengumumanData, Course, ScheduleItem, Announcement } from './mockData';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Simulate random errors for testing error handling
const shouldSimulateError = false; // Set to true to test error states

export class ApiService {
    // Fetch KHS/Grades
    static async fetchKHS(): Promise<Course[]> {
        await delay(1000); // Simulate network delay

        if (shouldSimulateError && Math.random() > 0.7) {
            throw new Error('Gagal mengambil data KHS. Silakan coba lagi.');
        }

        return mockKHSData;
    }

    // Fetch Jadwal/Schedule from Firebase
    static async fetchJadwal(nim?: string): Promise<ScheduleItem[]> {
        try {
            // Get NIM from parameter or use default for testing
            const studentNim = nim || '2024010101';
            
            const jadwalRef = collection(db, `students/${studentNim}/jadwal`);
            const snapshot = await getDocs(jadwalRef);

            const jadwal: ScheduleItem[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                jadwal.push({
                    id: doc.id,
                    hari: data.hari,
                    waktuMulai: data.jamMulai, // Map jamMulai to waktuMulai
                    waktuSelesai: data.jamSelesai, // Map jamSelesai to waktuSelesai
                    mataKuliah: data.mataKuliah,
                    kode: data.kode,
                    ruangan: data.ruangan,
                    dosen: data.dosen,
                });
            });

            return jadwal;
        } catch (error: any) {
            console.warn('Error fetching jadwal from Firebase:', error?.message || error);
            // Return empty array instead of throwing to prevent app crash
            return [];
        }
    }

    // Fetch Pengumuman/Announcements
    static async fetchPengumuman(): Promise<Announcement[]> {
        await delay(600);

        if (shouldSimulateError && Math.random() > 0.7) {
            throw new Error('Gagal mengambil data pengumuman. Silakan coba lagi.');
        }

        return mockPengumumanData;
    }

    // Fetch latest announcement for dashboard
    static async fetchLatestAnnouncement(): Promise<Announcement | null> {
        await delay(500);

        const announcements = await this.fetchPengumuman();
        return announcements.length > 0 ? announcements[0] : null;
    }
}
