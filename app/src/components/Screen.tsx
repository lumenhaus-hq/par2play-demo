import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useEffect, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hrefFor, prevStep, progressFor, type FlowStep } from "../flow";
import { useApp } from "../state";
import { fonts, theme } from "../theme";
import { ProgressBar } from "./ProgressBar";

type Props = {
  title: string;
  subtitle?: string;
  step?: FlowStep;
  onBack?: () => void;
  hideBack?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
  requireMember?: boolean;
  testID?: string;
  bar?: { now: number; max: number };
};

export function Screen({
  title,
  subtitle,
  step,
  onBack,
  hideBack = false,
  footer,
  children,
  requireMember = true,
  testID,
  bar,
}: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { hydrated, state } = useApp();
  const ready = hydrated && (!requireMember || state.member !== null);

  useEffect(() => {
    if (!requireMember || !hydrated || state.member) return;
    router.replace("/sign-in");
  }, [hydrated, requireMember, router, state.member]);

  if (!ready) return <View style={styles.root} />;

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
    <View style={styles.root} testID={testID}>
      <View style={styles.column}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
            {progress ? <ProgressBar now={progress.now} max={progress.max} /> : null}
            {back ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={back}
                style={styles.back}
              >
                <ArrowLeft color={theme.ink} size={22} strokeWidth={2.4} />
              </Pressable>
            ) : null}
          </View>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <Text accessibilityRole="header" aria-level={1} style={styles.title}>
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            <View style={styles.body}>{children}</View>
          </ScrollView>
          {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: "center",
  },
  column: {
    flex: 1,
    width: "100%",
    maxWidth: theme.maxWidth,
    backgroundColor: theme.bg,
  },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: theme.pad,
    gap: 14,
    paddingBottom: 4,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: theme.ink,
    backgroundColor: theme.card,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: theme.pad,
    paddingBottom: 16,
    flexGrow: 1,
  },
  title: {
    color: theme.text,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    marginTop: 8,
  },
  subtitle: {
    color: theme.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 8,
  },
  body: {
    marginTop: 22,
    gap: 12,
  },
  footer: {
    paddingHorizontal: theme.pad,
    paddingTop: 8,
  },
});
