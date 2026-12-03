import { useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { hrefFor, resumeStep } from "../src/flow";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

const SPLASH_MS = 1000;

export default function SplashScreen() {
  const router = useRouter();
  const { hydrated, state } = useApp();
  const destination = hrefFor(
    resumeStep({
      contact: state.contact,
      hasMember: state.member !== null,
      profile: state.profile,
      answered: state.answered,
      onboardingComplete: state.onboardingComplete,
    }),
  );

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      router.replace(destination);
    }, SPLASH_MS);
    return () => clearTimeout(timer);
  }, [destination, hydrated, router]);

  return (
    <View style={styles.root} testID="splash">
      <Text accessibilityRole="header" aria-level={1} style={styles.wordmark}>
        Par2Play
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  wordmark: {
    color: theme.text,
    fontFamily: fonts.display,
    fontSize: 56,
    lineHeight: 72,
    textAlign: "center",
  },
});
