import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { impact } from "../haptics";
import { cutouts } from "../photos";
import { weekdayShort, type Upcoming } from "../upcoming";
import { Button, ButtonRow } from "./Button";
import { Rise } from "./Rise";
import { Text } from "./Text";
import { color, font, radius, space } from "./tokens";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

/** The member's next session, set huge: date, time, bay, coach. */
export function BookedHero({
  item,
  banter,
  note,
  onCalendar,
  onCancel,
}: {
  item: Upcoming;
  banter: string;
  note?: string;
  onCalendar: () => void;
  onCancel: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const day = weekdayShort(item.date);
  const month = MONTHS[item.date.getMonth()];
  const lesson = item.coach !== null;

  return (
    <View style={styles.hero} testID="home-hero">
      <Image
        source={lesson ? cutouts.glove : cutouts.ball}
        style={lesson ? styles.glove : styles.ballCut}
        resizeMode="contain"
        accessibilityLabel=""
        aria-hidden
      />
      <Text kind="caption" tone="lime" style={styles.eyebrow}>
        {`UP NEXT · ${item.kind.toUpperCase()}`}
      </Text>
      <View accessibilityLabel={`${day} ${month} ${item.date.getDate()}, ${item.time}, ${item.place}`}>
        <Text tone="ink" style={styles.day}>
          {`${day} ${month}`.toUpperCase()}
        </Text>
        <Text tone="ink" style={styles.date}>
          {`${item.date.getDate()}`}
        </Text>
        <Text tone="lime" style={styles.time}>
          {`${item.time} · ${item.place}`}
        </Text>
      </View>
      {item.coach ? (
        <View style={styles.coach}>
          <View style={styles.avatar} aria-hidden>
            <Text kind="label" tone="onLime">
              {initials(item.coach)}
            </Text>
          </View>
          <Text kind="label">{`${item.coach}, PGA coach`}</Text>
        </View>
      ) : null}
      <Text kind="mark" tone="ink" style={styles.banter}>
        {banter}
      </Text>
      {note ? (
        <Text kind="caption" tone="muted">
          {note}
        </Text>
      ) : null}
      {confirming ? (
        <Rise distance={8} duration={260}>
          <Text kind="label" style={styles.confirmText}>
            Cancel this one?
          </Text>
          <ButtonRow>
            <Button label="Keep it" variant="secondary" onPress={() => setConfirming(false)} />
            <Button
              label="Yes, cancel"
              onPress={() => {
                impact();
                onCancel();
              }}
            />
          </ButtonRow>
        </Rise>
      ) : (
        <ButtonRow>
          <Button label="Add to calendar" onPress={onCalendar} />
          <Button label="Cancel" variant="secondary" onPress={() => setConfirming(true)} />
        </ButtonRow>
      )}
    </View>
  );
}

/** Best next move from the recommendation engine, when nothing is booked. */
export function MoveHero({
  title,
  price,
  reason,
  banter,
  image,
  primary,
  onPrimary,
  onMore,
}: {
  title: string;
  price: string;
  reason: string;
  banter: string;
  image: number;
  primary: string;
  onPrimary: () => void;
  onMore: () => void;
}) {
  return (
    <View style={styles.hero} testID="home-hero">
      <View style={styles.photoWrap}>
        <Image source={image} style={styles.photo} resizeMode="cover" accessibilityLabel="" />
      </View>
      <Text kind="caption" tone="lime" style={styles.eyebrow}>
        YOUR NEXT MOVE
      </Text>
      <Text tone="ink" style={styles.moveTitle} accessibilityRole="header" aria-level={2}>
        {title}
      </Text>
      <Text tone="lime" style={styles.time}>
        {price}
      </Text>
      <Text kind="mark" tone="ink" style={styles.banter}>
        {banter}
      </Text>
      <Text kind="body" tone="muted">
        {reason}
      </Text>
      <ButtonRow>
        <Button label={primary} onPress={onPrimary} />
        <Button label="Other options" variant="secondary" onPress={onMore} />
      </ButtonRow>
    </View>
  );
}

/** Brand-new member, nothing booked, nothing answered: banter and a way in. */
export function EmptyHero({
  headline,
  line,
  onBook,
  onLevel,
}: {
  headline: string;
  line: string;
  onBook: () => void;
  onLevel: () => void;
}) {
  return (
    <View style={styles.hero} testID="home-hero">
      <View style={styles.still} aria-hidden>
        <Image source={cutouts.tee} style={styles.tee} resizeMode="contain" accessibilityLabel="" />
        <Image source={cutouts.ball} style={styles.ballOnTee} resizeMode="contain" accessibilityLabel="" />
      </View>
      <Text tone="ink" style={styles.emptyTitle} accessibilityRole="header" aria-level={2}>
        {headline}
      </Text>
      <Text kind="body" tone="muted">
        {line}
      </Text>
      <ButtonRow>
        <Button label="Book a Bay" onPress={onBook} />
        <Button label="Find my level" variant="secondary" onPress={onLevel} />
      </ButtonRow>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space[3], paddingTop: space[2], paddingBottom: space[4], position: "relative" },
  eyebrow: { letterSpacing: 1.4, fontFamily: font.bold },
  day: { fontFamily: font.display, fontSize: 30, lineHeight: 32, letterSpacing: -0.4 },
  date: { fontFamily: font.display, fontSize: 132, lineHeight: 124, letterSpacing: -6, marginLeft: -6 },
  time: { fontFamily: font.display, fontSize: 28, lineHeight: 32, letterSpacing: -0.4 },
  glove: {
    position: "absolute",
    right: 0,
    top: space[8],
    width: 136,
    height: 180,
    transform: [{ rotate: "14deg" }],
  },
  ballCut: { position: "absolute", right: space[2], top: space[10], width: 120, height: 120 },
  coach: { flexDirection: "row", alignItems: "center", gap: space[3] },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.lime,
  },
  banter: { fontSize: 20, lineHeight: 26 },
  confirmText: { marginBottom: space[2] },
  photoWrap: { height: 168, borderRadius: radius.image, overflow: "hidden", backgroundColor: color.card },
  photo: { width: "100%", height: "100%" },
  moveTitle: { fontFamily: font.display, fontSize: 56, lineHeight: 56, letterSpacing: -1.6 },
  still: { height: 196, alignItems: "center", justifyContent: "flex-end" },
  tee: { width: 40, height: 120 },
  ballOnTee: { position: "absolute", bottom: 114, width: 76, height: 76 },
  emptyTitle: { fontFamily: font.display, fontSize: 40, lineHeight: 42, letterSpacing: -1 },
});
