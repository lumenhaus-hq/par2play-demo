import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export function selection() {
  if (Platform.OS === "web") return;
  void Haptics.selectionAsync();
}

export function impact() {
  if (Platform.OS === "web") return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export function success() {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
