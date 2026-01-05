import React, { PropsWithChildren } from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { theme } from "@/lib/theme";

export default function Card({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.color.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.color.border,
    marginBottom: 16,
  },
});
