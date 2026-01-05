import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { theme } from "@/lib/theme";
export default function Logo() {
  return (
    <View style={s.wrap}>
      <Text style={s.mark}>K</Text>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {
    height: 96,
    width: 96,
    borderRadius: 20,
    backgroundColor: "#101b34",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#253766",
  },
  mark: { fontSize: 56, fontWeight: "900", color: theme.color.primary },
});
