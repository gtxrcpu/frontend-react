# Firebase Realtime Setup Guide

Panduan ini akan membantu kamu setup Firebase Firestore agar data real-time bisa berfungsi.

## Status Saat Ini

✅ App sudah bisa connect ke Firebase
✅ Firestore rules file sudah dibuat (`firestore.rules`)
✅ Script populate data sudah siap (`scripts/populateFirestore.js`)
❌ **Firestore rules belum di-deploy ke Firebase Console**

## Langkah-Langkah Setup

### Step 1: Deploy Firestore Rules ke Firebase Console

Ada 2 cara:

#### Cara 1: Manual via Firebase Console (Recommended - Paling Mudah)

1. Buka Firebase Console: https://console.firebase.google.com/
2. Pilih project: **uas-react-39a53**
3. Klik **Firestore Database** di sidebar kiri
4. Klik tab **Rules**
5. Copy-paste rules berikut:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Allow read/write access to all documents for development
    // WARNING: These rules allow anyone to read/write to your database
    // Change these rules before deploying to production!
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

6. Klik **Publish**
7. Tunggu beberapa detik sampai rules aktif

#### Cara 2: Via Firebase CLI (Advanced)

```bash
# Install Firebase CLI (kalau belum)
npm install -g firebase-tools

# Login ke Firebase
firebase login

# Initialize Firebase di project
firebase init firestore

# Deploy rules
firebase deploy --only firestore:rules
```

### Step 2: Populate Data ke Firestore

Setelah rules di-deploy, jalankan script untuk isi data:

```bash
npm run populate-firestore
```

Script ini akan membuat:
- ✅ Student profile (Bentar Ramadihan - NIM: 2024010101)
- ✅ 6 mata kuliah di KHS
- ✅ 8 jadwal kuliah (Senin-Sabtu)

### Step 3: Verify Data di Firebase Console

1. Buka Firebase Console
2. Klik **Firestore Database**
3. Kamu akan lihat struktur data seperti ini:

```
students/
  └── 2024010101/
      ├── nama: "Bentar Ramadihan"
      ├── nim: "2024010101"
      ├── prodi: "Teknik Informatika"
      ├── khs/
      │   └── 2024-1/
      │       └── courses/
      │           ├── khs-1 (Pemrograman Dasar)
      │           ├── khs-2 (Matematika Diskrit)
      │           ├── khs-3 (Algoritma)
      │           ├── khs-4 (Basis Data)
      │           ├── khs-5 (Pemrograman Web)
      │           └── khs-6 (Jaringan Komputer)
      └── jadwal/
          ├── jadwal-1 (Senin 08:00 - Pemrograman Mobile)
          ├── jadwal-2 (Senin 13:00 - Basis Data Lanjut)
          ├── jadwal-3 (Selasa 08:00 - RPL)
          ├── jadwal-4 (Rabu 10:30 - AI)
          ├── jadwal-5 (Kamis 08:00 - Sistem Terdistribusi)
          ├── jadwal-6 (Jumat 08:00 - Keamanan Informasi)
          ├── jadwal-7 (Jumat 13:00 - Manajemen Proyek TI)
          └── jadwal-8 (Sabtu 08:00 - Etika Profesi)
```

### Step 4: Test Real-time Sync di App

1. Buka app di Expo Go
2. Login dengan NIM: **2024010101**
3. Cek halaman:
   - **Profile** - harus muncul nama "Bentar Ramadihan"
   - **KHS** - harus muncul 6 mata kuliah
   - **Jadwal** - harus muncul 8 jadwal
   - **Dashboard** - harus muncul kelas hari ini

4. Test real-time sync:
   - Buka Firebase Console
   - Edit data (misalnya ubah nama di profile)
   - **App akan otomatis update tanpa reload!** 🎉

### Step 5: Test Real-time dengan Multiple Devices (Optional)

1. Buka app di 2 device berbeda (atau 1 device + 1 browser)
2. Login dengan NIM yang sama
3. Tambah tugas di device 1
4. Lihat tugas muncul otomatis di device 2!

## Troubleshooting

### Error: "Missing or insufficient permissions"

**Penyebab:** Firestore rules belum di-deploy

**Solusi:** Ikuti Step 1 di atas untuk deploy rules

### Error: "Network request failed"

**Penyebab:** Tidak ada koneksi internet atau Firebase project tidak aktif

**Solusi:** 
- Cek koneksi internet
- Pastikan Firebase project aktif di console

### Data tidak muncul di app

**Penyebab:** Data belum di-populate atau NIM salah

**Solusi:**
- Jalankan `npm run populate-firestore`
- Pastikan login dengan NIM: **2024010101**

### App masih pakai mock data

**Penyebab:** Firebase timeout (lebih dari 2 detik)

**Solusi:**
- Cek koneksi internet
- Cek Firebase Console apakah data sudah ada
- Lihat console log untuk error messages

## Keuntungan Real-time Firebase

✅ **Data Persistent** - Data tidak hilang saat reload
✅ **Real-time Sync** - Update otomatis di semua device
✅ **Offline Support** - App tetap jalan tanpa internet (pakai cache)
✅ **Multi-device** - Sync antar device otomatis
✅ **No Backend Needed** - Firebase handle semua backend logic

## Next Steps

Setelah Firebase real-time jalan:

1. ✅ Test semua fitur dengan data real
2. ✅ Lanjut ke Phase 4: Notification Settings UI
3. ✅ Implement backend untuk FCM push notifications
4. ✅ Deploy app ke production

## Production Considerations

⚠️ **PENTING:** Rules saat ini allow semua orang read/write!

Sebelum production, ganti rules dengan yang lebih secure:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Students collection
    match /students/{nim} {
      // Allow users to read their own data
      allow read: if request.auth != null && request.auth.uid == nim;
      
      // Allow users to write their own data
      allow write: if request.auth != null && request.auth.uid == nim;
      
      // Subcollections
      match /{subcollection}/{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == nim;
      }
    }
  }
}
```

---

**Need Help?** Kalau ada error atau pertanyaan, screenshot error message dan tanya!
