import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { impact } from "../src/haptics";
import { photos } from "../src/photos";
import { fonts, theme } from "../src/theme";

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Image source={photos.swing} style={styles.photo} accessibilityIgnoresInvertColors accessibilityLabel="Golfer finishing a swing" />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <Text style={styles.mark}>Par2Play</Text>
        <Text accessibilityRole="header" aria-level={1} style={styles.tagline}>
          A bay for your people.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take a quick tour"
          onPress={() => {
            impact();
            router.push("/tour");
          }}
          style={styles.tour}
        >
          <Text style={styles.tourLabel}>Take a quick tour</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign in"
          onPress={() => {
            impact();
            router.push("/sign-in");
          }}
          style={styles.signIn}
        >
          <Text style={styles.signInLabel}>Sign in</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.sheet,
    alignItems: "center",
  },
  photo: {
    width: "100%",
    maxWidth: theme.maxWidth,
    flex: 1,
  },
  sheet: {
    width: "100%",
    maxWidth: theme.maxWidth,
    backgroundColor: theme.sheet,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: 12,
  },
  mark: {
    color: theme.onSheet,
    fontFamily: fonts.mark,
    fontSize: 28,
    lineHeight: 34,
  },
  tagline: {
    color: theme.onSheet,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    marginBottom: 8,
  },
  tour: {
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: theme.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  tourLabel: {
    color: theme.ink,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
  signIn: {
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: theme.lime,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  signInLabel: {
    color: theme.onLime,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 20,
  },
});
