# Quick Firebase Setup - 5 Menit! ⚡

Ikuti langkah ini untuk enable real-time data di app.

## Step 1: Update Firestore Rules (2 menit)

1. Buka: https://console.firebase.google.com/project/uas-react-39a53/firestore/rules
2. Replace semua text dengan ini:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Klik **Publish** (tombol biru di atas)
4. Tunggu 10 detik

## Step 2: Populate Data (1 menit)

Di terminal project, jalankan:

```bash
npm run populate-firestore
```

Kamu akan lihat output seperti ini:

```
🚀 Starting Firestore population...
📝 Creating student profile...
✅ Student profile created
📚 Adding KHS data...
✅ Added 6 courses to KHS
📅 Adding Jadwal data...
✅ Added 8 schedule entries
🎉 Firestore population complete!
```

## Step 3: Test di App (2 menit)

1. Reload app di Expo Go
2. Login dengan NIM: **2024010101**
3. Cek halaman Profile, KHS, Jadwal - semua data harus muncul!

## Test Real-time Sync

1. Buka Firebase Console: https://console.firebase.google.com/project/uas-react-39a53/firestore/data
2. Klik `students` → `2024010101`
3. Edit field `nama` - ubah jadi nama lain
4. **Lihat app - nama langsung berubah tanpa reload!** 🎉

---

## Troubleshooting

**Error: "Missing or insufficient permissions"**
→ Step 1 belum selesai. Pastikan rules sudah di-publish.

**Data tidak muncul**
→ Jalankan `npm run populate-firestore` lagi.

**Masih pakai mock data**
→ Normal! App pakai mock data sebagai fallback kalau Firebase lambat.

---

**Selesai!** App sekarang pakai Firebase real-time. Data sync otomatis di semua device! 🚀
