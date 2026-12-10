import { Platform, ToastAndroid } from "react-native";

// There is no hover on a touch screen, so a long press shows a button's description as a short toast.
// The app is Android only; the guard keeps this harmless anywhere else.
export function showHint(text: string): void {
  if (Platform.OS === "android") ToastAndroid.show(text, ToastAndroid.SHORT);
}
