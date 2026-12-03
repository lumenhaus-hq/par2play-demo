import { useState } from "react";
import {
  Button,
  ButtonRow,
  Card,
  Chip,
  IconButton,
  OptionCard,
  ProgressBar,
  Screen,
  Tabs,
  Text,
  Toggle,
} from "../src/ui";

export default function StyleGuideScreen() {
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState<"overview" | "activity">("overview");
  return (
    <Screen title="Styleguide" requireMember={false} hideBack bar={{ now: 2, max: 5 }}>
      <Text kind="mark" tone="lime">
        Par2Play
      </Text>
      <Text kind="display">Display · Syne</Text>
      <Text kind="title">Title · Syne</Text>
      <Text kind="heading">Heading · Outfit</Text>
      <Text kind="body">Body · Outfit</Text>
      <Text kind="label">Label · Outfit</Text>
      <Text kind="caption" tone="muted">
        Caption · Outfit
      </Text>
      <ProgressBar now={2} max={5} />
      <Tabs
        value={tab}
        options={[
          { id: "overview", label: "Overview" },
          { id: "activity", label: "Activity" },
        ]}
        onChange={setTab}
      />
      <Button label="Primary lime" onPress={() => undefined} />
      <ButtonRow>
        <Button label="Secondary" variant="secondary" onPress={() => undefined} />
        <Button label="Primary" onPress={() => undefined} />
      </ButtonRow>
      <Button label="Ghost" variant="ghost" onPress={() => undefined} />
      <IconButton label="Back" direction="back" onPress={() => undefined} />
      <IconButton label="Next" direction="next" onPress={() => undefined} />
      <OptionCard
        label="Add yards off the tee"
        detail="Carry more fairway"
        icon="crosshair"
        role="radio"
        selected
        onPress={() => undefined}
      />
      <OptionCard
        label="Get up and down"
        detail="Around the green and in"
        icon="target"
        role="checkbox"
        selected={false}
        onPress={() => undefined}
      />
      <Card chips={["$70/hour", "30 min"]}>
        <Text kind="heading">Card</Text>
        <Text kind="body" tone="muted">
          Content box
        </Text>
      </Card>
      <Chip label="Chip" />
      <Chip label="Active" tone="dark" />
      <Toggle label="Remind me" body="A note on this device." on={on} onChange={setOn} />
    </Screen>
  );
}
