import type { ExpoConfig } from "expo/config";

const baseUrl = (process.env.EXPO_BASE_URL ?? "").trim().replace(/\/+$/, "");
const projectId = process.env.EAS_PROJECT_ID?.trim();

const config: ExpoConfig = {
  name: "Par2Play",
  slug: "par2play-members",
  version: "1.0.0",
  orientation: "portrait",
  scheme: "par2play",
  userInterfaceStyle: "dark",
  icon: "./assets/icon.png",
  backgroundColor: "#10140E",
  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.par2play.members",
  },
  android: {
    package: "com.par2play.members",
    softwareKeyboardLayoutMode: "resize",
    adaptiveIcon: {
      backgroundColor: "#10140E",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    bundler: "metro",
    output: "single",
    favicon: "./assets/favicon.png",
    name: "Par2Play",
    shortName: "Par2Play",
    lang: "en",
    description: "Par2Play members",
    backgroundColor: "#10140E",
    themeColor: "#10140E",
    display: "standalone",
  },
  experiments: {
    baseUrl,
  },
  runtimeVersion: {
    policy: "sdkVersion",
  },
  updates: projectId ? { url: `https://u.expo.dev/${projectId}` } : undefined,
  extra: projectId ? { eas: { projectId } } : undefined,
  plugins: [
    "expo-router",
    "expo-font",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#10140E",
        image: "./assets/splash-icon.png",
        resizeMode: "contain",
        imageWidth: 120,
      },
    ],
    "@react-native-community/datetimepicker",
  ],
};

export default config;
