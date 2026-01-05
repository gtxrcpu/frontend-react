// Mock data for SIAKAD app

export interface Course {
    id: string;
    kode: string;
    nama: string;
    sks: number;
    nilai: string;
    score: number;
    semester: number;
}

export interface ScheduleItem {
    id: string;
    hari: string;
    mataKuliah: string;
    kode: string;
    waktuMulai: string;
    waktuSelesai: string;
    ruangan: string;
    dosen: string;
}

export interface Announcement {
    id: string;
    judul: string;
    kategori: string;
    tanggal: string;
    preview: string;
    konten: string;
}

// Mock KHS Data
export const mockKHSData: Course[] = [
    {
        id: '1',
        kode: 'TIF101',
        nama: 'Pemrograman Dasar',
        sks: 3,
        nilai: 'A',
        score: 4.0,
        semester: 1,
    },
    {
        id: '2',
        kode: 'TIF102',
        nama: 'Matematika Diskrit',
        sks: 3,
        nilai: 'A-',
        score: 3.7,
        semester: 1,
    },
    {
        id: '3',
        kode: 'TIF103',
        nama: 'Algoritma dan Struktur Data',
        sks: 4,
        nilai: 'B+',
        score: 3.3,
        semester: 1,
    },
    {
        id: '4',
        kode: 'TIF104',
        nama: 'Basis Data',
        sks: 3,
        nilai: 'A',
        score: 4.0,
        semester: 1,
    },
    {
        id: '5',
        kode: 'TIF105',
        nama: 'Pemrograman Web',
        sks: 3,
        nilai: 'A-',
        score: 3.7,
        semester: 1,
    },
    {
        id: '6',
        kode: 'TIF106',
        nama: 'Jaringan Komputer',
        sks: 3,
        nilai: 'B+',
        score: 3.3,
        semester: 1,
    },
];

// Mock Jadwal Data
export const mockJadwalData: ScheduleItem[] = [
    {
        id: '1',
        hari: 'Senin',
        mataKuliah: 'Pemrograman Mobile',
        kode: 'TIF201',
        waktuMulai: '08:00',
        waktuSelesai: '10:30',
        ruangan: 'Lab Komputer 1',
        dosen: 'Dr. Ahmad Fauzi, M.Kom',
    },
    {
        id: '2',
        hari: 'Senin',
        mataKuliah: 'Kecerdasan Buatan',
        kode: 'TIF202',
        waktuMulai: '13:00',
        waktuSelesai: '15:30',
        ruangan: 'Ruang 301',
        dosen: 'Dr. Siti Nurhaliza, M.Kom',
    },
    {
        id: '3',
        hari: 'Selasa',
        mataKuliah: 'Rekayasa Perangkat Lunak',
        kode: 'TIF203',
        waktuMulai: '08:00',
        waktuSelesai: '10:30',
        ruangan: 'Ruang 302',
        dosen: 'Prof. Budi Santoso, Ph.D',
    },
    {
        id: '4',
        hari: 'Rabu',
        mataKuliah: 'Sistem Operasi',
        kode: 'TIF204',
        waktuMulai: '10:30',
        waktuSelesai: '13:00',
        ruangan: 'Lab Komputer 2',
        dosen: 'Dr. Rina Widya, M.Kom',
    },
    {
        id: '4b',
        hari: 'Rabu',
        mataKuliah: 'Pemrograman Web Lanjut',
        kode: 'TIF207',
        waktuMulai: '14:00',
        waktuSelesai: '16:30',
        ruangan: 'Lab Komputer 1',
        dosen: 'Ir. Dedi Suryadi, M.T',
    },
    {
        id: '5',
        hari: 'Kamis',
        mataKuliah: 'Grafika Komputer',
        kode: 'TIF205',
        waktuMulai: '08:00',
        waktuSelesai: '10:30',
        ruangan: 'Lab Multimedia',
        dosen: 'Dr. Hendra Wijaya, M.Kom',
    },
    {
        id: '6',
        hari: 'Jumat',
        mataKuliah: 'Keamanan Informasi',
        kode: 'TIF206',
        waktuMulai: '08:00',
        waktuSelesai: '10:30',
        ruangan: 'Ruang 303',
        dosen: 'Dr. Linda Sari, M.Kom',
    },
    {
        id: '7',
        hari: 'Jumat',
        mataKuliah: 'Manajemen Proyek TI',
        kode: 'TIF208',
        waktuMulai: '13:00',
        waktuSelesai: '15:30',
        ruangan: 'Ruang 304',
        dosen: 'Ir. Bambang Sutrisno, M.M',
    },
    {
        id: '8',
        hari: 'Sabtu',
        mataKuliah: 'Etika Profesi',
        kode: 'TIF209',
        waktuMulai: '08:00',
        waktuSelesai: '10:30',
        ruangan: 'Ruang 201',
        dosen: 'Dr. Maya Kusuma, S.Kom, M.Kom',
    },
];

// Mock Pengumuman Data
export const mockPengumumanData: Announcement[] = [
    {
        id: '1',
        judul: 'Pendaftaran KRS Semester Genap 2024/2025',
        kategori: 'Akademik',
        tanggal: '2024-12-05',
        preview: 'Pendaftaran KRS untuk semester genap tahun akademik 2024/2025 akan dibuka mulai tanggal 15 Desember 2024.',
        konten: 'Pendaftaran Kartu Rencana Studi (KRS) untuk semester genap tahun akademik 2024/2025 akan dibuka mulai tanggal 15 Desember 2024 hingga 20 Desember 2024. Mahasiswa diwajibkan untuk mengisi KRS sesuai dengan jadwal yang telah ditentukan. Informasi lebih lanjut dapat menghubungi bagian akademik.',
    },
    {
        id: '2',
        judul: 'Seminar Teknologi AI dan Machine Learning',
        kategori: 'Event',
        tanggal: '2024-12-08',
        preview: 'Fakultas Sains dan Teknologi mengadakan seminar tentang perkembangan terkini AI dan Machine Learning.',
        konten: 'Fakultas Sains dan Teknologi dengan bangga mengumumkan akan mengadakan seminar nasional bertema "AI dan Machine Learning: Masa Depan Teknologi" pada tanggal 20 Desember 2024. Seminar ini akan menghadirkan pembicara dari industri dan akademisi terkemuka. Pendaftaran dibuka untuk umum.',
    },
    {
        id: '3',
        judul: 'Libur Natal dan Tahun Baru',
        kategori: 'Pengumuman',
        tanggal: '2024-12-10',
        preview: 'Universitas akan libur pada tanggal 25 Desember 2024 - 2 Januari 2025.',
        konten: 'Dalam rangka perayaan Hari Natal dan Tahun Baru, universitas akan libur mulai tanggal 25 Desember 2024 hingga 2 Januari 2025. Perkuliahan akan dimulai kembali pada tanggal 3 Januari 2025. Selamat berlibur dan selamat merayakan Natal serta Tahun Baru!',
    },
    {
        id: '4',
        judul: 'Beasiswa Prestasi Semester Ganjil 2024/2025',
        kategori: 'Beasiswa',
        tanggal: '2024-12-03',
        preview: 'Pengumuman penerima beasiswa prestasi untuk semester ganjil tahun akademik 2024/2025.',
        konten: 'Selamat kepada mahasiswa yang telah terpilih sebagai penerima beasiswa prestasi semester ganjil 2024/2025. Daftar penerima dapat dilihat di papan pengumuman fakultas. Pencairan beasiswa akan dilakukan pada tanggal 15 Desember 2024.',
    },
];

// Calculate GPA from courses
export const calculateGPA = (courses: Course[]): number => {
    if (courses.length === 0) return 0;

    const totalScore = courses.reduce((sum, course) => sum + (course.score * course.sks), 0);
    const totalSKS = courses.reduce((sum, course) => sum + course.sks, 0);

    return totalSKS > 0 ? totalScore / totalSKS : 0;
};

// Get grade color
export const getGradeColor = (nilai: string): string => {
    switch (nilai) {
        case 'A':
            return '#2DCE89';
        case 'A-':
            return '#5E72E4';
        case 'B+':
            return '#11CDEF';
        case 'B':
            return '#FFA726';
        case 'B-':
            return '#FB6340';
        case 'C+':
        case 'C':
            return '#F5365C';
        default:
            return '#8E8E93';
    }
};
// Mock Presensi Data
export interface Attendance {
    id: string;
    mataKuliah: string;
    kode: string;
    pertemuan: number;
    tanggal: string;
    status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpha';
    waktu: string;
    topik: string;
}

export const mockPresensiData: Attendance[] = [
    {
        id: '1',
        mataKuliah: 'Pemrograman Mobile',
        kode: 'TIF201',
        pertemuan: 1,
        tanggal: '2024-09-02',
        status: 'Hadir',
        waktu: '08:00',
        topik: 'Pengenalan React Native'
    },
    {
        id: '2',
        mataKuliah: 'Pemrograman Mobile',
        kode: 'TIF201',
        pertemuan: 2,
        tanggal: '2024-09-09',
        status: 'Hadir',
        waktu: '08:00',
        topik: 'Komponen Dasar'
    },
    {
        id: '3',
        mataKuliah: 'Basis Data',
        kode: 'TIF104',
        pertemuan: 1,
        tanggal: '2024-09-03',
        status: 'Hadir',
        waktu: '10:30',
        topik: 'Pengantar Basis Data'
    },
    {
        id: '4',
        mataKuliah: 'Jaringan Komputer',
        kode: 'TIF106',
        pertemuan: 1,
        tanggal: '2024-09-04',
        status: 'Sakit',
        waktu: '13:00',
        topik: 'Konsep Dasar Jaringan'
    },
    {
        id: '5',
        mataKuliah: 'Pemrograman Web',
        kode: 'TIF105',
        pertemuan: 1,
        tanggal: '2024-09-05',
        status: 'Hadir',
        waktu: '08:00',
        topik: 'HTML & CSS Fundamentals'
    }
];
