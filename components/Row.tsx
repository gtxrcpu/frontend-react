import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { theme } from "@/lib/theme";

export default function Row({ left, right }: { left: string; right: string }) {
  return (
    <View style={s.row}>
      <Text style={s.left}>{left}</Text>
      <Text style={s.right}>{right}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  left: { color: theme.color.sub },
  right: { color: theme.color.text, fontWeight: "800" },
});
