import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { badgeState, journeyFor } from "../src/journey";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { Screen, Text } from "../src/ui";
import { SkillBadge } from "../src/ui/SkillBadge";
import { color, radius, space } from "../src/ui/tokens";

/** All nine skill badges, in the member's earned, to-earn, or locked state. */
export default function BadgesScreen() {
  const router = useRouter();
  const { state } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const journey = journeyFor(name, state.profile, state.attended);

  return (
    <Screen
      title="Skill badges"
      titleKind="title"
      accent={false}
      subtitle="Demo copy for the coaches to confirm."
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
    >
      <View style={styles.list}>
        {journey.stages.map((stage) => {
          const stateName = badgeState(stage.index, journey.unlocked);
          const stars = stage.index === journey.stages.length - 1 && stateName === "earned" ? journey.legend : 0;
          return (
            <View key={stage.index} style={styles.card}>
              <SkillBadge stage={stage.index + 1} state={stateName} width={84} stars={stars} />
              <View style={styles.copy}>
                <Text kind="eyebrow" tone="muted">{`Stage ${stage.index + 1}`}</Text>
                <Text kind="heading" accessibilityRole="header" aria-level={2}>
                  {stage.title}
                </Text>
                <Text kind="body" tone="muted">
                  {stage.learn}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[3] },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[4],
    padding: space[4],
    borderRadius: radius.card,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
});
