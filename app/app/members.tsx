import { useRouter } from "expo-router";
import { Linking, StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import { MOCK_MEMBER } from "../src/member";
import { EVENTS_PHONE, EVENTS_TEL, SOCIALS, type Social } from "../src/socials";
import { useApp } from "../src/state";
import { BottomNav, PaperCard, PointsWallet, Screen, Text, glowFrom } from "../src/ui";
import { color, space } from "../src/ui/tokens";

export default function MembersScreen() {
  const router = useRouter();
  const { state } = useApp();
  const points = state.member?.points ?? MOCK_MEMBER.points;

  const act = (social: Social) => {
    const action = social.action;
    switch (action.kind) {
      case "book":
        router.push(confirmTarget(action.product));
        return;
      case "call":
        void Linking.openURL(EVENTS_TEL);
        return;
      default: {
        const never: never = action;
        return never;
      }
    }
  };

  return (
    <Screen
      kicker="Members area"
      title="Events & socials"
      accent="socials"
      hideBack
      headerRight={<PointsWallet points={points} onPress={() => router.push("/settings")} />}
      edgeFooter
      footer={<BottomNav active="members" />}
    >
      <View style={styles.list}>
        {SOCIALS.map((social) => (
          <PaperCard
            key={social.id}
            title={social.title}
            glow={glowFrom(social.glow[1], social.glow[0])}
            cta={{ label: social.action.label, onPress: () => act(social) }}
            items={social.items}
          >
            <Text kind="label" style={styles.when}>
              {social.when}
            </Text>
          </PaperCard>
        ))}
        <Text kind="caption" tone="muted" align="center">
          {`Dates and packages come from the events team: ${EVENTS_PHONE}.`}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[4] },
  when: { color: color.onLime },
});
