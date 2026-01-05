/**
 * Script to populate Firestore with mock data for development
 * Run this script to initialize Firebase with sample data
 * 
 * Usage: npx ts-node scripts/populateFirestore.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, writeBatch } from 'firebase/firestore';

// Firebase config - same as in config/firebase.ts
const firebaseConfig = {
    apiKey: "AIzaSyACCXCIyHPrDxqVaFkQbyMUEAd5h8dS1H0",
    authDomain: "uas-react-39a53.firebaseapp.com",
    projectId: "uas-react-39a53",
    storageBucket: "uas-react-39a53.firebasestorage.app",
    messagingSenderId: "727135574990",
    appId: "1:727135574990:web:dd7491e78f539a6ed0699f",
    measurementId: "G-C2MNJRBCT9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Mock data
const mockKHSData = [
    {
        id: 'khs-1',
        kode: 'IF101',
        nama: 'Pemrograman Dasar',
        sks: 3,
        nilai: 'A',
        mutu: 4.0,
        semester: '2024-1'
    },
    {
        id: 'khs-2',
        kode: 'IF102',
        nama: 'Matematika Diskrit',
        sks: 3,
        nilai: 'A-',
        mutu: 3.7,
        semester: '2024-1'
    },
    {
        id: 'khs-3',
        kode: 'IF103',
        nama: 'Algoritma dan Struktur Data',
        sks: 4,
        nilai: 'B+',
        mutu: 3.3,
        semester: '2024-1'
    },
    {
        id: 'khs-4',
        kode: 'IF104',
        nama: 'Basis Data',
        sks: 3,
        nilai: 'A',
        mutu: 4.0,
        semester: '2024-1'
    },
    {
        id: 'khs-5',
        kode: 'IF105',
        nama: 'Pemrograman Web',
        sks: 3,
        nilai: 'B+',
        mutu: 3.3,
        semester: '2024-1'
    },
    {
        id: 'khs-6',
        kode: 'IF106',
        nama: 'Jaringan Komputer',
        sks: 3,
        nilai: 'A-',
        mutu: 3.7,
        semester: '2024-1'
    }
];

// Generate jadwal with current time for testing
function generateMockJadwalData() {
    const now = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const today = days[now.getDay()];
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Format time as HH:mm
    const formatTime = (hour: number, minute: number) => {
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    };

    // Calculate times for testing
    const completedStart = formatTime(currentHour - 2, 0);
    const completedEnd = formatTime(currentHour - 1, 30);
    
    const ongoingStart = formatTime(currentHour, Math.max(0, currentMinute - 30));
    const ongoingEnd = formatTime(currentHour + 1, currentMinute + 30);
    
    const upcomingStart = formatTime(currentHour + 2, 0);
    const upcomingEnd = formatTime(currentHour + 3, 30);

    const mockJadwalData = [
        // TODAY - Completed class
        {
            id: 'jadwal-completed',
            hari: 'Kamis', // Force Kamis for demo
            jamMulai: '21:00',
            jamSelesai: '22:30',
            mataKuliah: 'Pemrograman Mobile',
            kode: 'IF301',
            ruangan: 'Lab Komputer 1',
            dosen: 'Dr. Ahmad Fauzi, M.Kom',
            kelasType: 'NR' as const // Kelas Non-Reguler
        },
        // TODAY - Ongoing class (CURRENT) - Force to current time for demo
        {
            id: 'jadwal-ongoing',
            hari: 'Kamis', // Force Kamis for demo
            jamMulai: '23:00',
            jamSelesai: '00:30',
            mataKuliah: 'Basis Data Lanjut',
            kode: 'IF302',
            ruangan: 'Ruang 301',
            dosen: 'Prof. Siti Nurhaliza, Ph.D',
            kelasType: 'R' as const // Kelas Reguler
        },
        // TODAY - Upcoming class
        {
            id: 'jadwal-upcoming',
            hari: 'Kamis', // Force Kamis for demo
            jamMulai: '01:00',
            jamSelesai: '02:30',
            mataKuliah: 'Rekayasa Perangkat Lunak',
            kode: 'IF303',
            ruangan: 'Ruang 302',
            dosen: 'Dr. Budi Santoso, M.T',
            kelasType: 'NR' as const // Kelas Non-Reguler
        },
        // Other days
        {
            id: 'jadwal-1',
            hari: 'Senin',
            jamMulai: '08:00',
            jamSelesai: '10:30',
            mataKuliah: 'Kecerdasan Buatan',
            kode: 'IF304',
            ruangan: 'Lab Komputer 2',
            dosen: 'Dr. Dewi Lestari, M.Kom',
            kelasType: 'R' as const // Kelas Reguler
        },
        {
            id: 'jadwal-2',
            hari: 'Selasa',
            jamMulai: '08:00',
            jamSelesai: '10:30',
            mataKuliah: 'Sistem Terdistribusi',
            kode: 'IF305',
            ruangan: 'Ruang 303',
            dosen: 'Dr. Eko Prasetyo, M.Sc',
            kelasType: 'R' as const // Kelas Reguler
        },
        {
            id: 'jadwal-3',
            hari: 'Rabu',
            jamMulai: '10:30',
            jamSelesai: '13:00',
            mataKuliah: 'Keamanan Informasi',
            kode: 'IF306',
            ruangan: 'Lab Komputer 3',
            dosen: 'Dr. Fitri Handayani, M.Kom',
            kelasType: 'NR' as const // Kelas Non-Reguler
        },
        {
            id: 'jadwal-4',
            hari: 'Kamis',
            jamMulai: '08:00',
            jamSelesai: '10:30',
            mataKuliah: 'Manajemen Proyek TI',
            kode: 'IF307',
            ruangan: 'Ruang 304',
            dosen: 'Dr. Gunawan Wibisono, MBA',
            kelasType: 'R' as const // Kelas Reguler
        },
        {
            id: 'jadwal-5',
            hari: 'Jumat',
            jamMulai: '08:00',
            jamSelesai: '10:30',
            mataKuliah: 'Etika Profesi',
            kode: 'IF308',
            ruangan: 'Ruang 305',
            dosen: 'Prof. Hendra Kusuma, Ph.D',
            kelasType: 'NR' as const // Kelas Non-Reguler
        },
    ];

    return mockJadwalData;
}

const mockJadwalData = generateMockJadwalData();

const studentProfile = {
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
    }
};

async function populateFirestore() {
    console.log('🚀 Starting Firestore population...\n');

    try {
        const nim = '2024010101';
        const batch = writeBatch(db);

        // 1. Create student profile
        console.log('📝 Creating student profile...');
        const studentRef = doc(db, 'students', nim);
        await setDoc(studentRef, studentProfile);
        console.log('✅ Student profile created\n');

        // 2. Add KHS data
        console.log('📚 Adding KHS data...');
        for (const course of mockKHSData) {
            const khsRef = doc(db, `students/${nim}/khs/${course.semester}/courses/${course.id}`);
            batch.set(khsRef, course);
        }
        console.log(`✅ Added ${mockKHSData.length} courses to KHS\n`);

        // 3. Add Jadwal data
        console.log('📅 Adding Jadwal data...');
        for (const jadwal of mockJadwalData) {
            const jadwalRef = doc(db, `students/${nim}/jadwal`, jadwal.id);
            batch.set(jadwalRef, jadwal);
        }
        console.log(`✅ Added ${mockJadwalData.length} schedule entries\n`);

        // Commit batch
        console.log('💾 Committing to Firestore...');
        await batch.commit();
        console.log('✅ All data committed successfully!\n');

        console.log('🎉 Firestore population complete!');
        console.log('\nData summary:');
        console.log(`- Student: ${studentProfile.nama} (${nim})`);
        console.log(`- KHS Courses: ${mockKHSData.length}`);
        console.log(`- Jadwal Entries: ${mockJadwalData.length}`);
        console.log('\n✨ You can now use the app with real-time Firebase data!');

    } catch (error) {
        console.error('❌ Error populating Firestore:', error);
        throw error;
    }
}

// Run the script
populateFirestore()
    .then(() => {
        console.log('\n✅ Script completed successfully');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Script failed:', error);
        process.exit(1);
    });
