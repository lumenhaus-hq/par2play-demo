import { useState } from "react";
import { Button, ButtonRow, Card, Chip, IconButton, OptionCard, ProgressBar, Screen, Text, Toggle } from "../src/ui";

export default function StyleGuideScreen() {
  const [on, setOn] = useState(true);
  return (
    <Screen title="Styleguide" requireMember={false} hideBack bar={{ now: 2, max: 5 }}>
      <Text kind="display">Display</Text>
      <Text kind="title">Title</Text>
      <Text kind="heading">Heading</Text>
      <Text kind="body">Body</Text>
      <Text kind="label">Label</Text>
      <Text kind="caption" tone="muted">
        Caption
      </Text>
      <ProgressBar now={2} max={5} />
      <Button label="Primary" onPress={() => undefined} />
      <ButtonRow>
        <Button label="Secondary" variant="secondary" onPress={() => undefined} />
        <Button label="Primary" onPress={() => undefined} />
      </ButtonRow>
      <Button label="Ghost" variant="ghost" onPress={() => undefined} />
      <IconButton label="Back" direction="back" onPress={() => undefined} />
      <IconButton label="Next" direction="next" onPress={() => undefined} />
      <OptionCard label="Single select" icon="flag" role="radio" selected onPress={() => undefined} />
      <OptionCard label="Multi select" icon="target" role="checkbox" selected={false} onPress={() => undefined} />
      <Card chips={["$70/hour", "30 min"]}>
        <Text kind="heading">Card</Text>
        <Text kind="body" tone="muted">
          Content box
        </Text>
      </Card>
      <Chip label="Chip" />
      <Toggle label="Remind me" body="A note on this device." on={on} onChange={setOn} />
    </Screen>
  );
}
