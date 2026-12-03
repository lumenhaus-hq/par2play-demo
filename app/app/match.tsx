import { useRouter } from "expo-router";
import { hrefFor } from "../src/flow";
import { nextRecommendationIndex, rankRecommendations, recommendationAt, whyThisFits } from "../src/recommend";
import { useApp } from "../src/state";
import { Button, ButtonRow, RecommendationStack, Screen, Text } from "../src/ui";

export default function MatchScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex, finish } = useApp();
  const matches = rankRecommendations(state.profile, today);
  const current = recommendationAt(matches, state.matchIndex);
  const why = whyThisFits(state.profile, today);

  return (
    <Screen
      step="match"
      title="We have a few recommendations!"
      titleKind="title"
      footer={
        current ? (
          <ButtonRow>
            <Button
              label="Show me another"
              variant="secondary"
              disabled={matches.length < 2}
              onPress={() => setMatchIndex(nextRecommendationIndex(state.matchIndex, matches.length))}
            />
            <Button label={current.buttonLabel} onPress={() => router.push("/book")} />
          </ButtonRow>
        ) : (
          <Button label="Back to questions" onPress={() => router.push("/looking")} />
        )
      }
    >
      {current ? (
        <RecommendationStack
          items={matches}
          index={state.matchIndex}
          why={why}
          onSwipeNext={() => setMatchIndex(nextRecommendationIndex(state.matchIndex, matches.length))}
          onSwipeBook={() => router.push("/book")}
        />
      ) : (
        <Text kind="body" tone="muted">
          Answer a few questions and a next step will show up here.
        </Text>
      )}
      <Button
        label="Skip"
        variant="ghost"
        onPress={() => {
          finish();
          router.replace(hrefFor("home"));
        }}
      />
    </Screen>
  );
}
