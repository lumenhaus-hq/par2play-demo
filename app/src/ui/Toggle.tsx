import { Pressable, StyleSheet, View } from "react-native";
import { selection } from "../haptics";
import { Text } from "./Text";
import { color, radius } from "./tokens";

export function Toggle({
  label,
  body,
  on,
  onChange,
}: {
  label: string;
  body?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text kind="label">{label}</Text>
        {body ? (
          <Text kind="body" tone="muted">
            {body}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={label}
        aria-checked={on}
        accessibilityState={{ checked: on }}
        onPress={() => {
          selection();
          onChange(!on);
        }}
        style={[styles.track, on && styles.trackOn]}
      >
        <View style={[styles.knob, on && styles.knobOn]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  track: {
    width: 52,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: color.track,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  trackOn: { backgroundColor: color.lime },
  knob: { width: 26, height: 26, borderRadius: 999, backgroundColor: color.ink },
  knobOn: { alignSelf: "flex-end", backgroundColor: color.onLime },
});
