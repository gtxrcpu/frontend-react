import React, { createContext, useContext, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { theme } from "@/lib/theme";

type T = "success" | "info" | "warn" | "error";
type Toast = { id: number; msg: string; type: T };

const Ctx = createContext<(msg: string, type?: T) => void>(() => {});
export function useToast() {
  return useContext(Ctx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const idRef = useRef(1);

  const show = (msg: string, type: T = "info") => {
    const id = idRef.current++;
    setItems((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 2500);
  };

  return (
    <Ctx.Provider value={show}>
      {children}
      <View pointerEvents="box-none" style={styles.wrap}>
        {items.map((t) => (
          <Item key={t.id} t={t} />
        ))}
      </View>
    </Ctx.Provider>
  );
}

function Item({ t }: { t: Toast }) {
  const a = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(a, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);
  const bg = {
    success: "#163d31",
    info: "#17223d",
    warn: "#3d3417",
    error: "#3d1b20",
  }[t.type];
  const border = {
    success: "#35c48f",
    info: "#5b8cff",
    warn: "#ffcd4d",
    error: "#ff6b81",
  }[t.type];

  return (
    <Animated.View
      style={[
        styles.item,
        {
          backgroundColor: bg,
          borderColor: border,
          opacity: a,
          transform: [
            {
              translateY: a.interpolate({
                inputRange: [0, 1],
                outputRange: [10, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.text}>{t.msg}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  item: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 8,
    maxWidth: "92%",
  },
  text: { color: theme.color.text, fontWeight: "700" },
});
