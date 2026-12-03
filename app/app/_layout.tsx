import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { usePrefersReducedMotion } from "../src/motion";
import { AppStateProvider } from "../src/state";
import { color } from "../src/ui/tokens";

void SystemUI.setBackgroundColorAsync(color.bg);

export default function RootLayout() {
  const reduceMotion = usePrefersReducedMotion();
  const [fontsLoaded, fontError] = useFonts({
    OutfitRegular: require("../assets/fonts/Outfit-Regular.ttf"),
    OutfitMedium: require("../assets/fonts/Outfit-Medium.ttf"),
    OutfitSemiBold: require("../assets/fonts/Outfit-SemiBold.ttf"),
    OutfitBold: require("../assets/fonts/Outfit-Bold.ttf"),
    SyneBold: require("../assets/fonts/SyneBold.ttf"),
    SyneSemiBold: require("../assets/fonts/SyneSemiBold.ttf"),
    PermanentMarker: require("../assets/fonts/PermanentMarker.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppStateProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: reduceMotion ? "none" : "slide_from_right",
              animationDuration: reduceMotion ? 0 : 220,
              gestureEnabled: true,
              contentStyle: { backgroundColor: color.bg },
            }}
          />
        </AppStateProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.bg,
  },
});
