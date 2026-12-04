import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { leaderboard } from "../src/board";
import { useApp } from "../src/state";
import { Screen, Text } from "../src/ui";
import { color, font, radius, space } from "../src/ui/tokens";

/** The full example board. Rival rows are example data; You follows checked-in lessons. */
export default function LeaderboardScreen() {
  const router = useRouter();
  const { state } = useApp();
  const rows = leaderboard(state.attended);

  return (
    <Screen
      title="Leaderboard"
      titleKind="title"
      accent={false}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
    >
      <View style={styles.board}>
        {rows.map((row) => (
          <View key={row.initials} style={[styles.row, row.you && styles.you]}>
            <Text style={[styles.rank, row.you && styles.rankYou]}>{`${row.rank}`}</Text>
            <View style={[styles.avatar, row.you && styles.avatarYou]}>
              <Text style={[styles.initials, row.you && styles.initialsYou]}>{row.initials}</Text>
            </View>
            <Text kind="label" style={styles.flex}>
              {row.name}
            </Text>
            <Text style={styles.count}>
              {`${row.lessons}`}
              <Text style={styles.countLabel}> lessons</Text>
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  board: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingVertical: space[1],
    paddingHorizontal: space[2],
  },
  row: { flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 56, paddingHorizontal: space[2] },
  you: { backgroundColor: "rgba(198,255,26,0.12)", borderRadius: 16, borderWidth: 2, borderColor: color.lime },
  rank: { width: 22, fontFamily: font.display, fontSize: 20, lineHeight: 24, color: color.muted },
  rankYou: { color: color.lime },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarYou: { backgroundColor: color.lime },
  initials: { fontFamily: font.eyebrow, fontSize: 12, lineHeight: 16, color: color.ink },
  initialsYou: { color: color.onLime },
  flex: { flex: 1 },
  count: { fontFamily: font.display, fontSize: 20, lineHeight: 24, color: color.ink },
  countLabel: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18, color: color.muted },
});
