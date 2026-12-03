import { useRouter } from "expo-router";
import { CATALOG, VENUE_LINE } from "../src/catalog";
import { photos } from "../src/photos";
import { useApp } from "../src/state";
import { Button, ButtonRow, Card, Screen, Text } from "../src/ui";

export default function MembersDayScreen() {
  const router = useRouter();
  const { book, finish } = useApp();
  return (
    <Screen
      title="Try a free members day"
      hideBack
      footer={
        <ButtonRow>
          <Button
            label="Not now"
            variant="secondary"
            onPress={() => {
              finish();
              router.replace("/home");
            }}
          />
          <Button
            label={CATALOG.membersDay.buttonLabel}
            onPress={() => {
              book({
                productId: "members-day",
                title: CATALOG.membersDay.title,
                reason: CATALOG.membersDay.priceLabel,
                buttonLabel: CATALOG.membersDay.buttonLabel,
                slotId: "members-day",
                slotLabel: "Members day",
                recurring: false,
                windows: [],
                remind: false,
              });
              router.replace("/home");
            }}
          />
        </ButtonRow>
      }
    >
      <Card image={photos.green}>
        <Text kind="heading" tone="muted" strike>
          {`$${CATALOG.membersDay.strikeAmount}`}
        </Text>
        <Text kind="display">{CATALOG.membersDay.priceLabel}</Text>
        <Text kind="body" tone="muted">
          {VENUE_LINE}
        </Text>
      </Card>
    </Screen>
  );
}
