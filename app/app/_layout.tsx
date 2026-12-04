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
    ArchivoExtraBold: require("../assets/fonts/Archivo-ExtraBold.ttf"),
    BarlowRegular: require("../assets/fonts/Barlow-Regular.ttf"),
    BarlowSemiBold: require("../assets/fonts/Barlow-SemiBold.ttf"),
    ChakraPetchSemiBold: require("../assets/fonts/ChakraPetch-SemiBold.ttf"),
    PermanentMarker: require("../assets/fonts/PermanentMarker-Regular.ttf"),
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
