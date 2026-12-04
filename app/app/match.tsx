import { useRouter } from "expo-router";
import { confirmTarget } from "../src/book-routes";
import { hrefFor } from "../src/flow";
import { isCheckoutId } from "../src/offers";
import { nextRecommendationIndex, recommendationAt, recommendationsFor, whyThisFits } from "../src/recommend";
import { useApp } from "../src/state";
import { StyleSheet } from "react-native";
import { Button, ButtonRow, RecommendationStack, Screen, Tap, Text } from "../src/ui";
import { color, radius } from "../src/ui/tokens";

export default function MatchScreen() {
  const router = useRouter();
  const { state, today, setMatchIndex, finish } = useApp();
  const matches = recommendationsFor(state.profile, today, state.offer);
  const current = recommendationAt(matches, state.matchIndex);
  const why = whyThisFits(state.profile, today);
  const checkout = () => router.push(current && isCheckoutId(current.id) ? confirmTarget(current.id) : "/book");
  const showNext = () => setMatchIndex(nextRecommendationIndex(state.matchIndex, matches.length));

  return (
    <Screen
      step="match"
      title="Recommended for you"
      accent="Recommended"
      subtitle={matches.length > 1 ? `${matches.length} options. Swipe or tap to compare.` : undefined}
      headerRight={
        <Tap
          accessibilityRole="button"
          accessibilityLabel="Skip"
          onPress={() => {
            finish();
            router.replace(hrefFor("home"));
          }}
          style={styles.skip}
          hoverStyle={styles.skipHover}
        >
          <Text kind="label">Skip</Text>
        </Tap>
      }
      footer={
        current ? (
          <ButtonRow>
            <Button label="Next option" variant="secondary" disabled={matches.length < 2} onPress={showNext} />
            <Button label={current.buttonLabel} onPress={checkout} />
          </ButtonRow>
        ) : (
          <Button label="Back to goals" onPress={() => router.push("/goals")} />
        )
      }
    >
      {current ? (
        <RecommendationStack
          items={matches}
          index={state.matchIndex}
          why={why}
          onSwipeNext={showNext}
          onSwipeBook={checkout}
        />
      ) : (
        <Text kind="body" tone="muted">
          Answer the two questions and your recommendations show up here.
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  skip: { minHeight: 48, paddingHorizontal: 16, justifyContent: "center", borderRadius: radius.pill },
  skipHover: { backgroundColor: color.ghostHover },
});
