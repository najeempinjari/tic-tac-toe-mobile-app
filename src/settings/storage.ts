// src/settings/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function readStored(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function writeStored(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Storage can fail, for example when the disk is full. The app keeps working without saving.
  }
}
