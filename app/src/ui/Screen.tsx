import { useRouter } from "expo-router";
import { useEffect, useRef, type ComponentRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hrefFor, prevStep, progressFor, type FlowStep } from "../flow";
import { useApp } from "../state";
import { GrainBackdrop } from "./GrainBackdrop";
import { DisplayTitle } from "./DisplayTitle";
import { IconButton } from "./IconButton";
import { ProgressBar } from "./ProgressBar";
import { Rise } from "./Rise";
import { Text } from "./Text";
import { color, layout, space } from "./tokens";

export function Screen({
  title,
  kicker,
  accent,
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
  headerRight,
  belowTitle,
  edgeFooter = false,
  scrollKey,
  showTitle = true,
}: {
  title: string;
  /** Small line above the title, e.g. a greeting. */
  kicker?: string;
  /** Word set in marker; defaults to the last word. */
  accent?: string | false;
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
  headerRight?: ReactNode;
  belowTitle?: ReactNode;
  edgeFooter?: boolean;
  /** The body scrolls back to the top whenever this changes, e.g. on a tab switch. */
  scrollKey?: string;
  /** Home draws its own title row. The `title` string is unused on screen. */
  showTitle?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { hydrated, state } = useApp();
  const ready = hydrated && (!requireMember || state.member !== null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);

  useEffect(() => {
    if (!requireMember || !hydrated || state.member) return;
    router.replace("/sign-in");
  }, [hydrated, requireMember, router, state.member]);

  const titleTone = canvas === "ink" ? "onSheet" : "ink";
  if (!ready) {
    return (
      <View style={styles.root}>
        <GrainBackdrop canvas={canvas} />
      </View>
    );
  }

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
    <View style={styles.root}>
      <View style={styles.column}>
        <GrainBackdrop canvas={canvas} />
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={[styles.header, { paddingTop: Math.max(insets.top, space[3]) }]}>
            {progress ? (
              <ProgressBar now={progress.now} max={progress.max} label={`Step ${progress.now} of ${progress.max}`} />
            ) : null}
            {back || headerRight ? (
              <View style={styles.headerRow}>
                {back ? <IconButton label="Back" direction="back" onPress={back} /> : <View style={styles.spacer} />}
                {headerRight}
              </View>
            ) : null}
          </View>
          <ScrollView
            ref={scroller}
            style={styles.flex}
            contentContainerStyle={[styles.scroll, center && styles.center]}
            keyboardShouldPersistTaps="handled"
            tabIndex={0}
          >
            {showTitle ? (
            <Rise>
              {kicker ? (
                <View style={styles.kicker}>
                  <Text kind="eyebrow" tone="muted" align={center ? "center" : "left"}>
                    {kicker}
                  </Text>
                </View>
              ) : null}
              <DisplayTitle text={title} accent={accent} kind={titleKind} tone={titleTone} align={center ? "center" : "left"} />
              {subtitle ? (
                <View style={styles.subtitle}>
                  <Text kind="body" tone="muted">
                    {subtitle}
                  </Text>
                </View>
              ) : null}
            </Rise>
            ) : null}
            {belowTitle ? (
              <Rise delay={60} style={styles.below}>
                {belowTitle}
              </Rise>
            ) : null}
            <Rise delay={80} style={[styles.body, !showTitle && styles.bodyTight]}>
              {children}
            </Rise>
          </ScrollView>
          {footer ? (
            <View
              style={
                edgeFooter
                  ? styles.edgeFooter
                  : [styles.footer, { paddingBottom: Math.max(insets.bottom, space[4]) }]
              }
            >
              <Rise delay={160}>{footer}</Rise>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: layout.maxWidth, overflow: "hidden" },
  flex: { flex: 1 },
  header: { paddingHorizontal: layout.pad, gap: space[4], paddingBottom: space[1] },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  spacer: { width: layout.icon, height: layout.icon },
  scroll: { paddingHorizontal: layout.pad, paddingBottom: space[4], flexGrow: 1 },
  kicker: { marginBottom: space[1] },
  subtitle: { marginTop: space[2] },
  below: { marginTop: space[4] },
  center: { flexGrow: 1, justifyContent: "center" },
  body: { marginTop: space[5], gap: space[3] },
  bodyTight: { marginTop: space[2] },
  footer: { paddingHorizontal: layout.pad, paddingTop: space[2] },
  edgeFooter: { paddingTop: 0 },
});

