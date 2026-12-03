import { useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { usePrefersReducedMotion } from "../src/motion";
import { fonts, theme } from "../src/theme";

export default function FindingScreen() {
  const router = useRouter();
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const timer = setTimeout(() => router.replace("/match"), reduceMotion ? 200 : 1500);
    return () => clearTimeout(timer);
  }, [reduceMotion, router]);

  return (
    <View style={styles.root}>
      <Text style={styles.mark}>Par2Play</Text>
      <Text accessibilityRole="header" aria-level={1} style={styles.title}>
        Finding your best first move...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.lime,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 16,
  },
  mark: {
    color: theme.onLime,
    fontFamily: fonts.mark,
    fontSize: 28,
    lineHeight: 34,
  },
  title: {
    color: theme.onLime,
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 42,
    textAlign: "center",
  },
});
