import { useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { ButtonRow, PrimaryButton, SecondaryButton } from "../src/components/Buttons";
import { MatchCard } from "../src/components/MatchCard";
import { Screen } from "../src/components/Screen";
import { hrefFor } from "../src/flow";
import { nextRecommendationIndex, rankRecommendations, recommendationAt } from "../src/recommend";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function MatchScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex, finish } = useApp();
  const matches = rankRecommendations(state.profile, today);
  const current = recommendationAt(matches, state.matchIndex);

  return (
    <Screen
      step="match"
      title="Your match"
      footer={
        current ? (
          <ButtonRow>
            <SecondaryButton
              label="Show me another"
              disabled={matches.length < 2}
              onPress={() => setMatchIndex(nextRecommendationIndex(state.matchIndex, matches.length))}
            />
            <PrimaryButton label={current.buttonLabel} onPress={() => router.push("/book")} />
          </ButtonRow>
        ) : (
          <PrimaryButton label="Back to questions" onPress={() => router.push("/intent")} />
        )
      }
    >
      {current ? (
        <MatchCard
          recommendation={current}
          secondaryEnabled={matches.length > 1}
          onSecondary={() => setMatchIndex(nextRecommendationIndex(state.matchIndex, matches.length))}
          onPrimary={() => router.push("/book")}
        />
      ) : (
        <Text style={{ color: theme.muted, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 }}>
          Answer a few questions and a next step will show up here.
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Skip"
        onPress={() => {
          finish();
          router.replace(hrefFor("home"));
        }}
        style={{ minHeight: 44, justifyContent: "center" }}
      >
        <Text style={{ color: theme.text, fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 }}>Skip</Text>
      </Pressable>
    </Screen>
  );
}
