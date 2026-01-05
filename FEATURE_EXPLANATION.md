# Penjelasan Fitur SIAKAD Mobile

## Perbedaan Icon Mail dan Tambah Tugas

### 1. Icon Mail (add-message.tsx)
**Fungsi:** Mengirim pesan/pertanyaan ke Dosen atau Bagian Akademik

**Fitur:**
- Kirim pesan ke dosen
- Kirim pertanyaan ke bagian akademik
- Pilih tipe pesan (Dosen/Akademik)
- Input judul dan isi pesan
- Notifikasi akan dikirim ke penerima

**Use Case:**
- Mahasiswa ingin bertanya tentang materi kuliah ke dosen
- Mahasiswa ingin menanyakan jadwal ujian ke bagian akademik
- Mahasiswa ingin mengajukan permohonan ke akademik

### 2. Icon Tambah Tugas (add-task.tsx)
**Fungsi:** Menambahkan tugas/assignment pribadi ke daftar tugas

**Fitur:**
- Tambah tugas pribadi
- Set deadline tugas
- Pilih mata kuliah
- Tambah deskripsi tugas
- Track status tugas (pending/completed)

**Use Case:**
- Mahasiswa ingin mencatat tugas yang diberikan dosen
- Mahasiswa ingin mengatur deadline tugas
- Mahasiswa ingin track progress tugas

## Perbedaan Utama:

| Aspek | Icon Mail | Tambah Tugas |
|-------|-----------|--------------|
| Tujuan | Komunikasi dengan dosen/akademik | Manajemen tugas pribadi |
| Penerima | Dosen atau Bagian Akademik | Diri sendiri |
| Output | Pesan terkirim + notifikasi | Tugas tersimpan di daftar |
| Tracking | Tidak ada tracking | Ada status pending/completed |

---

## Fix yang Sudah Dilakukan

### 1. Calendar di Web
**Masalah:** DateTimePicker tidak muncul di web browser

**Solusi:** 
- Menambahkan fallback untuk web menggunakan HTML `<input type="date">`
- Mobile tetap menggunakan DateTimePicker native
- Platform detection dengan `Platform.OS === 'web'`

**File yang diubah:**
- `project/components/TaskModal.tsx`

### 2. Back Button
**Masalah:** Beberapa screen tidak punya tombol back

**Solusi:**
- Menambahkan back button di semua screen yang belum punya
- Menggunakan `router.back()` untuk navigasi

**File yang diubah:**
- `project/app/notification-demo.tsx`
- Dan screen lainnya sudah punya back button

---

## Cara Menggunakan

### Mengirim Pesan (Icon Mail):
1. Tap icon mail di dashboard
2. Pilih tipe pesan (Dosen/Akademik)
3. Isi judul pesan
4. Isi pesan
5. Tap "Kirim Pesan"

### Menambah Tugas (Icon +):
1. Tap icon + di dashboard atau di halaman Tugas
2. Isi judul tugas
3. Pilih mata kuliah
4. Pilih deadline (klik calendar icon)
5. Isi deskripsi (opsional)
6. Tap "Simpan"

---

**Catatan:** Kedua fitur ini berbeda dan melayani kebutuhan yang berbeda. Icon mail untuk komunikasi, icon + untuk manajemen tugas pribadi.
