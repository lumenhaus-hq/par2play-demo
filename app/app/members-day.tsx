import { useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { confirmTarget } from "../src/book-routes";
import { CATALOG, COURSE_COUNT } from "../src/catalog";
import { photos } from "../src/photos";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, Screen, Text } from "../src/ui";
import { color, space } from "../src/ui/tokens";

const INCLUDED = ["One hour in a Full Swing bay", `${COURSE_COUNT}+ courses and the range`, "Clubs on hand if you don't bring a bag"];

export default function MembersDayScreen() {
  const router = useRouter();
  const { setOffer, finish } = useApp();
  return (
    <Screen
      title="Your first hour is free"
      subtitle="Try a bay before you pick a plan."
      hideBack
      footer={
        <ButtonRow>
          <Button
            label="No thanks"
            variant="ghost"
            onPress={() => {
              finish();
              router.replace("/home");
            }}
          />
          <Button
            label="Book free hour"
            onPress={() => {
              setOffer("members-day");
              router.replace(confirmTarget("members-day"));
            }}
          />
        </ButtonRow>
      }
    >
      <Card image={photos.lounge}>
        <View style={styles.price}>
          <Text kind="display" tone="lime">
            {CATALOG.membersDay.priceLabel}
          </Text>
          <Text kind="heading" tone="muted" strike>
            {`$${CATALOG.membersDay.strikeAmount}`}
          </Text>
        </View>
        {INCLUDED.map((line) => (
          <View key={line} style={styles.line}>
            <Check color={color.lime} size={16} strokeWidth={2.6} />
            <Text kind="body">{line}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  price: { flexDirection: "row", alignItems: "baseline", gap: space[3] },
  line: { flexDirection: "row", alignItems: "center", gap: space[2] },
});
