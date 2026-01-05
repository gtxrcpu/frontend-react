import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  GestureResponderEvent,
} from "react-native";
import { theme } from "@/lib/theme";

type Props = {
  title: string;
  onPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  variant?: "primary" | "ghost";
};
export default function Button({
  title,
  onPress,
  disabled,
  variant = "primary",
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        variant === "primary" ? styles.primary : styles.ghost,
        disabled ? { opacity: 0.6 } : null,
        pressed && !disabled ? { transform: [{ scale: 0.98 }] } : null,
      ]}
    >
      <Text style={variant === "primary" ? styles.text : styles.textGhost}>
        {title}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  btn: {
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: theme.color.primary },
  ghost: {
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: "transparent",
  },
  text: { color: "#fff", fontWeight: "800" },
  textGhost: { color: theme.color.text, fontWeight: "800" },
});
