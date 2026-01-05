import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";
import { theme } from "@/lib/theme";

export default function ModalCard({
  visible,
  title,
  desc,
  onClose,
}: {
  visible: boolean;
  title: string;
  desc?: string;
  onClose: () => void;
}) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={s.backdrop}>
        <View style={s.card}>
          <Text style={s.title}>{title}</Text>
          {desc ? <Text style={s.desc}>{desc}</Text> : null}
          <Pressable style={s.btn} onPress={onClose}>
            <Text style={s.btnText}>Tutup</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "86%",
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 16,
    padding: 16,
  },
  title: { color: "#e6eeff", fontSize: 18, fontWeight: "800", marginBottom: 8 },
  desc: { color: "#93a4c8", marginBottom: 14 },
  btn: {
    backgroundColor: "#5b8cff",
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "white", fontWeight: "800" },
});
