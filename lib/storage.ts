import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "KHS_SEMESTER";

export async function getKHS<T = any[]>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function setKHS(value: any) {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
