import * as SplashScreen from "expo-splash-screen";
import { Platform } from "react-native";

void SplashScreen.preventAutoHideAsync();

if (Platform.OS === "web" && typeof document !== "undefined") {
  const style = document.createElement("style");
  style.setAttribute("data-par2play", "shell");
  style.textContent =
    "html,body,#root{height:100%;margin:0;background:#10140E;color:#F4F6EF}#root{display:flex;flex-direction:column}";
  document.head.appendChild(style);
}
