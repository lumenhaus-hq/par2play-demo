import { useEffect, useRef, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { sameDay } from "../dashboard";
import { selection } from "../haptics";
import { weekdayShort } from "../upcoming";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, layout, radius, space } from "./tokens";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const DAY_WIDTH = 60;
const GAP = space[2];

/** Scrollable day picker for the home, opened on the selected day, with a dot on days with a session. */
export function WeekStrip({
  days,
  value,
  booked,
  onChange,
}: {
  days: readonly Date[];
  value: Date;
  booked: readonly Date[];
  onChange: (day: Date) => void;
}) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const index = Math.max(0, days.findIndex((day) => sameDay(day, value)));

  useEffect(() => {
    scroller.current?.scrollTo({ x: Math.max(0, index - 2) * (DAY_WIDTH + GAP), animated: false });
  }, [index]);

  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.rail}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel="Pick a day"
    >
      {days.map((day) => {
        const on = sameDay(day, value);
        const count = booked.filter((date) => sameDay(date, day)).length;
        const name = weekdayShort(day);
        return (
          <Tap
            key={day.toISOString()}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            accessibilityLabel={`${name} ${day.getDate()} ${MONTHS[day.getMonth()]}${count ? `, ${count} booked` : ""}`}
            onPress={() => {
              selection();
              onChange(day);
            }}
            lift={2}
            style={[styles.day, on && styles.dayOn]}
            hoverStyle={on ? null : styles.hover}
          >
            <Text kind="caption" tone={on ? "onLime" : "muted"} align="center">
              {name}
            </Text>
            <Text kind="heading" tone={on ? "onLime" : "ink"} align="center">
              {`${day.getDate()}`}
            </Text>
            <View style={[styles.dot, count > 0 && (on ? styles.dotOnLime : styles.dotLime)]} />
          </Tap>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rail: { marginHorizontal: -layout.pad, flexGrow: 0 },
  row: { flexDirection: "row", gap: GAP, paddingHorizontal: layout.pad },
  day: {
    width: DAY_WIDTH,
    minHeight: 76,
    paddingVertical: space[2],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  dayOn: { backgroundColor: color.lime, borderColor: color.lime },
  hover: { backgroundColor: color.cardHover },
  dot: { width: 6, height: 6, borderRadius: radius.pill, marginTop: 2 },
  dotLime: { backgroundColor: color.lime },
  dotOnLime: { backgroundColor: color.onLime },
});
