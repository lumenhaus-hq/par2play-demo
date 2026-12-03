import { useRouter } from "expo-router";
import { useEffect, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hrefFor, prevStep, progressFor, type FlowStep } from "../flow";
import { useApp } from "../state";
import { IconButton } from "./IconButton";
import { ProgressBar } from "./ProgressBar";
import { Text } from "./Text";
import { color, layout, space } from "./tokens";

export function Screen({
  title,
  subtitle,
  step,
  onBack,
  hideBack = false,
  footer,
  children,
  requireMember = true,
  bar,
  canvas = "paper",
  center = false,
  titleKind = "display",
}: {
  title: string;
  subtitle?: string;
  step?: FlowStep;
  onBack?: () => void;
  hideBack?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
  requireMember?: boolean;
  bar?: { now: number; max: number };
  canvas?: "paper" | "ink";
  center?: boolean;
  titleKind?: "display" | "title";
}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { hydrated, state } = useApp();
  const ready = hydrated && (!requireMember || state.member !== null);

  useEffect(() => {
    if (!requireMember || !hydrated || state.member) return;
    router.replace("/sign-in");
  }, [hydrated, requireMember, router, state.member]);

  const ground = canvas === "ink" ? color.sheet : color.bg;
  const titleTone = canvas === "ink" ? "onSheet" : "ink";
  if (!ready) return <View style={[styles.root, { backgroundColor: ground }]} />;

  const previous = step ? prevStep(step, state.profile) : null;
  const back = hideBack
    ? undefined
    : onBack ??
      (previous
        ? () => {
            if (router.canGoBack()) router.back();
            else router.replace(hrefFor(previous));
          }
        : undefined);
  const progress = bar ?? (step ? progressFor(step, state.profile) : null);

  return (
    <View style={[styles.root, { backgroundColor: ground }]}>
      <View style={[styles.column, { backgroundColor: ground }]}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[styles.header, { paddingTop: Math.max(insets.top, space[3]) }]}>
            {progress ? <ProgressBar now={progress.now} max={progress.max} /> : null}
            {back ? <IconButton label="Back" direction="back" onPress={back} /> : null}
          </View>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.scroll, center && styles.center]}
            keyboardShouldPersistTaps="handled"
            tabIndex={0}
          >
            <Text kind={titleKind} tone={titleTone} accessibilityRole="header" aria-level={1} align={center ? "center" : "left"}>
              {title}
            </Text>
            {subtitle ? (
              <View style={styles.subtitle}>
                <Text kind="body" tone="muted">
                  {subtitle}
                </Text>
              </View>
            ) : null}
            <View style={styles.body}>{children}</View>
          </ScrollView>
          {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space[4]) }]}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: layout.maxWidth, backgroundColor: color.bg },
  flex: { flex: 1 },
  header: { paddingHorizontal: layout.pad, gap: space[4], paddingBottom: space[1] },
  scroll: { paddingHorizontal: layout.pad, paddingBottom: space[4], flexGrow: 1 },
  subtitle: { marginTop: space[2] },
  center: { flexGrow: 1, justifyContent: "center" },
  body: { marginTop: space[6], gap: space[3] },
  footer: { paddingHorizontal: layout.pad, paddingTop: space[2] },
});
