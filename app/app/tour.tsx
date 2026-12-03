import { useRouter } from "expo-router";
import { ArrowRight, Clock, Flag, Monitor } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { BAY_COUNT, COURSE_COUNT, HOURS_LABEL } from "../src/catalog";
import { films } from "../src/photos";
import { Button, Screen, Text, TourFilm } from "../src/ui";
import { color, radius, space } from "../src/ui/tokens";

const FACTS = [
  { icon: Monitor, title: `${BAY_COUNT} enclosed bays`, body: "Full Swing simulators with shot data on every swing." },
  { icon: Flag, title: `${COURSE_COUNT}+ courses`, body: "Play a full round or stay on the range. Clubs are on hand." },
  { icon: Clock, title: "Open 10am–10pm", body: "Every day. Book an hour, or come in any day on a membership." },
] as const;

export default function TourScreen() {
  const router = useRouter();
  return (
    <Screen
      title="Inside Par2Play Somerset"
      subtitle="A 30-second look at the bays."
      requireMember={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
      footer={
        <Button
          label="See membership plans"
          icon={<ArrowRight color={color.onLime} size={18} strokeWidth={2.4} />}
          onPress={() => router.push("/plans")}
        />
      }
    >
      <TourFilm source={films.tour} poster={films.tourPoster} label={`Video tour of Par2Play Somerset, open ${HOURS_LABEL}`} />
      <View style={styles.facts}>
        {FACTS.map(({ icon: Icon, title, body }) => (
          <View key={title} style={styles.fact}>
            <View style={styles.factIcon}>
              <Icon color={color.lime} size={20} strokeWidth={2.2} />
            </View>
            <View style={styles.factText}>
              <Text kind="label">{title}</Text>
              <Text kind="body" tone="muted">
                {body}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  facts: { marginTop: space[2], gap: space[4] },
  fact: { flexDirection: "row", gap: space[3], alignItems: "flex-start" },
  factIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.control - 6,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  factText: { flex: 1, gap: 2 },
});
