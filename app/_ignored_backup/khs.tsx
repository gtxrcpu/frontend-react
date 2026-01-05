import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Card from "@/components/Card";
import Row from "@/components/Row";
import Button from "@/components/Button";
import FadeIn from "@/components/FadeIn";
import ModalCard from "@/components/ModalCard";
import { theme } from "@/lib/theme";
import { DEFAULT_KHS, MK } from "@/lib/constants";
import { hitungIP, toHuruf } from "@/lib/grades";
import { getKHS, setKHS } from "@/lib/storage";
import { useToast } from "@/components/Toast";

type Variant = "cumlaude" | "good" | "warn";
function statusForIP(ip: number): {
  label: string;
  variant: Variant;
  icon: string;
} {
  if (ip >= 3.5)
    return {
      label: "Cumlaude — pertahankanlah!",
      variant: "cumlaude",
      icon: "🏆",
    };
  if (ip >= 3.0)
    return { label: "Bagus, tetap konsisten.", variant: "good", icon: "✅" };
  return {
    label: "Perlu ditingkatkan, semangat!",
    variant: "warn",
    icon: "⚠️",
  };
}

// Data contoh menghasilkan IP ~3.50 (avg ~87.6)
const KHS_IP_350: MK[] = [
  { kode: "IF3001", nama: "Pemrograman Mobile 2", sks: 3, nilaiAngka: 88 },
  { kode: "IF3002", nama: "Rekayasa Sistem Informasi", sks: 3, nilaiAngka: 88 },
  { kode: "IF3003", nama: "Kontrol & Audit SI", sks: 2, nilaiAngka: 88 },
  { kode: "IF3004", nama: "Testing & Implementasi SI", sks: 3, nilaiAngka: 88 },
  { kode: "IF3005", nama: "Manajemen Risiko TI", sks: 2, nilaiAngka: 86 },
];

export default function KHS() {
  const { nim = "232505004", nama = "Bentar Ramadhan" } = useLocalSearchParams<{
    nim?: string;
    nama?: string;
  }>();
  const [matkul, setMatkul] = useState<MK[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const toast = useToast();

  useEffect(() => {
    (async () => {
      try {
        const data = await getKHS<MK[]>();
        setMatkul(data ?? DEFAULT_KHS);
      } catch {
        setMatkul(DEFAULT_KHS);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const ip = useMemo(() => hitungIP(matkul), [matkul]);
  const status = statusForIP(ip);

  const saveLocal = async () => {
    try {
      await setKHS(matkul);
      setSaved(true);
      toast("Tersimpan ke local 💾", "success");
    } catch {
      toast("Gagal menyimpan", "error");
    }
  };

  if (!loaded)
    return (
      <View style={s.container}>
        <Text style={{ color: theme.color.text }}>Memuat KHS…</Text>
      </View>
    );

  return (
    <View style={s.container}>
      <FadeIn>
        <Card>
          <Text style={s.title}>Kartu Hasil Studi (KHS)</Text>
          <Row left="Nama / NIM" right={`${nama} / ${nim}`} />
          <Row left="Semester" right="5 (Ganjil)" />

          {/* Header tabel */}
          <View style={s.thead}>
            <Text style={[s.th, s.cKode]}>Kode</Text>
            <Text style={[s.th, s.cNama]}>Mata Kuliah</Text>
            <Text style={[s.th, s.cSKS]}>SKS</Text>
            <Text style={[s.th, s.cAngka]}>Angka</Text>
            <Text style={[s.th, s.cHuruf]}>Huruf</Text>
          </View>

          {/* Baris tabel */}
          <FlatList
            data={matkul}
            keyExtractor={(it) => it.kode}
            renderItem={({ item, index }) => (
              <View style={[s.row, index % 2 ? s.rowAlt : null]}>
                <Text style={[s.cell, s.cKode]}>{item.kode}</Text>
                <Text style={[s.cell, s.cNama]} numberOfLines={1}>
                  {item.nama}
                </Text>
                <Text style={[s.cell, s.cSKS]}>{item.sks}</Text>
                <Text style={[s.cell, s.cAngka]}>{item.nilaiAngka}</Text>
                <Text style={[s.cell, s.cHuruf]}>
                  {toHuruf(item.nilaiAngka)}
                </Text>
              </View>
            )}
          />

          <View style={{ height: 10 }} />
          <Row left="Jumlah MK" right={`${matkul.length} MK`} />
          <Row left="IP Semester (otomatis)" right={ip.toFixed(2)} />

          {/* Badge status */}
          <View
            style={[
              s.badge,
              status.variant === "cumlaude"
                ? s.badgeCumlaude
                : status.variant === "good"
                ? s.badgeGood
                : s.badgeWarn,
            ]}
          >
            <Text style={s.badgeText}>
              {status.icon} {status.label}
            </Text>
          </View>

          <View style={{ height: 12 }} />
          <View style={{ flexDirection: "row", columnGap: 12 }}>
            <View style={{ flex: 1 }}>
              <Button
                title="Tambah Dummy MK"
                onPress={() => {
                  const n = matkul.length + 1;
                  setMatkul((prev) => [
                    ...prev,
                    {
                      kode: `EL${3000 + n}`,
                      nama: `Mata Kuliah Opsional ${n}`,
                      sks: 2,
                      nilaiAngka: 70 + (n % 5) * 5,
                    },
                  ]);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Simpan ke Local" onPress={saveLocal} />
            </View>
          </View>

          <View style={{ height: 8 }} />
          <Button
            title="Set IP 3.50 (Cumlaude)"
            onPress={() => setMatkul(KHS_IP_350)}
          />
        </Card>
      </FadeIn>

      <ModalCard
        visible={saved}
        title="Berhasil disimpan"
        desc="Data KHS telah disimpan ke penyimpanan lokal perangkat."
        onClose={() => setSaved(false)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: theme.color.bg },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
    color: theme.color.text,
  },

  thead: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#22345e",
    paddingBottom: 6,
    marginBottom: 4,
  },
  th: { color: theme.color.sub, fontWeight: "700" },

  row: { flexDirection: "row", paddingVertical: 8 },
  rowAlt: { backgroundColor: "#0e1933" },

  cell: { color: theme.color.text },
  cKode: { width: 80 },
  cNama: { flex: 1 },
  cSKS: { width: 48, textAlign: "center" },
  cAngka: { width: 64, textAlign: "center" },
  cHuruf: { width: 64, textAlign: "center" },

  badge: {
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  badgeText: { fontWeight: "700", color: theme.color.text },
  badgeCumlaude: {
    backgroundColor: "#0f2d24",
    borderWidth: 1,
    borderColor: "#35c48f",
  },
  badgeGood: {
    backgroundColor: "#0f1933",
    borderWidth: 1,
    borderColor: "#5b8cff",
  },
  badgeWarn: {
    backgroundColor: "#33151b",
    borderWidth: 1,
    borderColor: "#ff6b81",
  },
});
