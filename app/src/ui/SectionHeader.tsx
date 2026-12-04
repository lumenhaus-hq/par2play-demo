import { StyleSheet, View } from "react-native";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.row}>
      <Text kind="heading" accessibilityRole="header" aria-level={2}>
        {title}
      </Text>
      {action && onAction ? (
        <Tap accessibilityRole="link" onPress={onAction} style={styles.link} hoverStyle={styles.hover}>
          <Text kind="label" tone="lime">
            {action}
          </Text>
        </Tap>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  link: { minHeight: 44, paddingHorizontal: space[2], justifyContent: "center", borderRadius: radius.pill },
  hover: { backgroundColor: color.ghostHover },
});
