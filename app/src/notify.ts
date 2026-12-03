import * as Notifications from "expo-notifications";

export async function askNotificationPermission(): Promise<"allow" | "not-now"> {
  try {
    const result = await Notifications.requestPermissionsAsync();
    return result.granted ? "allow" : "not-now";
  } catch {
    return "not-now";
  }
}
