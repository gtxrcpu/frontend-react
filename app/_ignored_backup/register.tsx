import React, { useMemo, useState } from "react";
import { View, Text, TextInput, StyleSheet, Alert } from "react-native";
import Card from "@/components/Card";
import Button from "@/components/Button";
import FadeIn from "@/components/FadeIn";
import { theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { goReplace } from "@/lib/nav";
import { useToast } from "@/components/Toast";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");

  const valid = useMemo(
    () => email.trim().length > 0 && pass.length >= 6 && pass === pass2,
    [email, pass, pass2]
  );

  const handleRegister = async () => {
    try {
      await register(email.trim(), pass);
      toast("Akun dibuat & login 🎉", "success");
      goReplace("/dashboard");
    } catch (e: any) {
      console.log("REGISTER ERROR:", e?.code, e?.message);
      Alert.alert("Gagal daftar", e?.code ?? e?.message ?? "Coba lagi.");
    }
  };

  return (
    <View style={s.container}>
      <FadeIn>
        <Card>
          <Text style={s.title}>Daftar Akun</Text>
          <TextInput
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={s.input}
            placeholderTextColor={theme.color.sub}
          />
          <TextInput
            placeholder="Password (min 6)"
            secureTextEntry
            value={pass}
            onChangeText={setPass}
            style={s.input}
            placeholderTextColor={theme.color.sub}
          />
          <TextInput
            placeholder="Konfirmasi Password"
            secureTextEntry
            value={pass2}
            onChangeText={setPass2}
            style={s.input}
            placeholderTextColor={theme.color.sub}
          />

          <Button title="Register" disabled={!valid} onPress={handleRegister} />
        </Card>
      </FadeIn>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    backgroundColor: theme.color.bg,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 12,
    color: theme.color.text,
  },
  input: {
    borderWidth: 1,
    borderColor: "#28406e",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    color: theme.color.text,
  },
});
