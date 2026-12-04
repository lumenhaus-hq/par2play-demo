import { Image, StyleSheet, View } from "react-native";
import { calendarWeek, sameDay } from "../dashboard";
import { cutouts } from "../photos";
import { compactTime, weekdayShort, type Upcoming } from "../upcoming";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, font, space } from "./tokens";

const LETTER = ["M", "T", "W", "T", "F", "S", "S"] as const;

/**
 * This week, Monday to Sunday.
 * A golf ball marks a day already played. A lime ring marks a booked day and shows the time.
 * Today is a dashed ring. Played days only come from sessions passed in `played`; the wireframe's
 * Mon/Wed balls are example art, not stored attendance.
 */
export function HabitWeek({
  today,
  sessions,
  played,
  value,
  pulse = false,
  onChange,
}: {
  today: Date;
  sessions: readonly Upcoming[];
  /** Days with a completed check-in. */
  played: readonly Date[];
  value: Date;
  /** Fills the selected day once, when Reserve is tapped. */
  pulse?: boolean;
  onChange: (day: Date) => void;
}) {
  const days = calendarWeek(today);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="This week" style={styles.row}>
      {days.map((day, index) => {
        const on = sameDay(day, value);
        const isToday = sameDay(day, today);
        const booked = sessions.find((session) => sameDay(session.date, day));
        const didPlay = played.some((date) => sameDay(date, day));
        const time = booked ? compactTime(booked.time) : null;
        const name = `${LETTER[index]}, ${weekdayShort(day)} ${day.getDate()}${isToday ? ", today" : ""}${time ? `, booked ${time}` : ""}${didPlay ? ", played" : ""}`;
        return (
          <Tap
            key={day.toISOString()}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            accessibilityLabel={name}
            onPress={() => onChange(day)}
            lift={0}
            style={styles.day}
          >
            <Text style={[styles.letter, isToday && styles.letterOn, time ? styles.letterBooked : null]}>{LETTER[index]}</Text>
            <View
              style={[
                styles.circle,
                time ? styles.booked : null,
                isToday && !time ? styles.today : null,
                isToday && time ? styles.todayBooked : null,
                pulse && on && time ? styles.pulse : null,
                didPlay && !time ? styles.played : null,
              ]}
            >
              {time ? (
                <Text style={[styles.time, time.length > 4 && styles.timeTight, pulse && on ? styles.timeOnLime : null]}>{time}</Text>
              ) : didPlay ? (
                <Image source={cutouts.ball} style={styles.ball} accessibilityLabel="" aria-hidden />
              ) : null}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  day: { flex: 1, minWidth: 0, alignItems: "center", gap: space[2], minHeight: 72 },
  letter: {
    fontFamily: font.eyebrow,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    color: color.muted,
  },
  letterOn: { color: color.ink },
  letterBooked: { color: color.lime },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  booked: { borderColor: color.lime, backgroundColor: "rgba(198,255,26,0.12)" },
  today: { borderStyle: "dashed", borderColor: "rgba(245,247,250,0.7)" },
  todayBooked: { borderStyle: "dashed", borderColor: color.lime, backgroundColor: "rgba(198,255,26,0.12)" },
  pulse: { backgroundColor: color.lime },
  played: { borderColor: "transparent", backgroundColor: "rgba(255,255,255,0.08)" },
  time: { fontFamily: font.display, fontSize: 11, lineHeight: 14, color: color.lime },
  timeTight: { fontSize: 9, lineHeight: 12 },
  timeOnLime: { color: color.onLime },
  ball: { width: 22, height: 22 },
});
