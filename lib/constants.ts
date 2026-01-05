// lib/constants.ts
export type MK = {
  kode: string;
  nama: string;
  sks: number;
  nilaiAngka: number;
};

// Ganti sesuai data kamu
export const VALID_NIM = "232505004";
export const VALID_DOB6 = "111005"; // ddmmyy -> 11/10/2005

// BUKAN readonly, supaya bisa dimodifikasi di state
export const DEFAULT_KHS: MK[] = [
  { kode: "IF3001", nama: "Pemrograman Mobile 2", sks: 3, nilaiAngka: 85 },
  { kode: "IF3002", nama: "Rekayasa Sistem Informasi", sks: 3, nilaiAngka: 78 },
  { kode: "IF3003", nama: "Kontrol & Audit SI", sks: 2, nilaiAngka: 80 },
  { kode: "IF3004", nama: "Testing & Implementasi SI", sks: 3, nilaiAngka: 88 },
  { kode: "IF3005", nama: "Manajemen Risiko TI", sks: 2, nilaiAngka: 76 },
];
