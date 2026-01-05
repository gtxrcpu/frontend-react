import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Card from "@/components/Card";
import Row from "@/components/Row";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import { go } from "@/lib/nav";
import { useAuth } from "@/lib/auth";

export default function Dashboard() {
  const { logout } = useAuth();
  const { nim = "232505004", nama = "Bentar Ramadhan" } = useLocalSearchParams<{
    nim?: string;
    nama?: string;
  }>();

  return (
    <View style={styles.container}>
      <Card>
        <Text style={styles.title}>Dashboard</Text>
        <View style={styles.profileRow}>
          <Avatar name={String(nama)} />
          <View style={{ flex: 1 }}>
            <Row left="NIM" right={String(nim)} />
            <Row left="Nama" right={String(nama)} />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={styles.title}>Info Akademik</Text>
        <Row left="Fakultas" right="Ilmu Komputer" />
        <Row left="Prodi" right="Sistem Informasi" />
        <Row left="Semester" right="5 (Ganjil)" />
        <Row left="IP Semester Ini" right="— lihat di KHS" />
        <Row left="IPK Sementara" right="3.42 (dummy)" />
        <View style={{ height: 12 }} />
        <Button title="Lihat KHS" onPress={() => go("/khs", { nim, nama })} />
      </Card>

      <Button title="Logout" onPress={logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  title: { fontSize: 18, fontWeight: "800", marginBottom: 8 },
  profileRow: { flexDirection: "row", alignItems: "center", columnGap: 12 },
});
