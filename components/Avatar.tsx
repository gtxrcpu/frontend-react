import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Avatar({ name = "Kamu" }: { name?: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <View style={styles.avatar}>
      <Text style={styles.text}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#eaf0ff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#cbd6ff",
  },
  text: { fontSize: 22, fontWeight: "800", color: "#3757ff" },
});
