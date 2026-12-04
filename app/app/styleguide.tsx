import { useState } from "react";
import { View } from "react-native";
import { HeroAvatar } from "../src/ui/HeroAvatar";
import { SkillBadge } from "../src/ui/SkillBadge";
import {
  Button,
  ButtonRow,
  Card,
  ChoiceChip,
  Chip,
  IconButton,
  GLOW_NEXT,
  OptionCard,
  PaperCard,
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
      <Text kind="display">Display · Archivo 800</Text>
      <Text kind="title">Title · Archivo 800</Text>
      <Text kind="heading">Heading · Archivo 800</Text>
      <Text kind="body">Body · Barlow 400</Text>
      <Text kind="label">Label · Barlow 600</Text>
      <Text kind="caption" tone="muted">
        Caption · Barlow 600
      </Text>
      <Text kind="eyebrow" tone="muted">
        Eyebrow · Chakra Petch 600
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
        label="More distance"
        detail="Ball speed and carry on the launch monitor"
        icon="crosshair"
        role="radio"
        selected
        onPress={() => undefined}
      />
      <OptionCard
        label="Short game"
        detail="Chips, pitches and putts inside 50 yards"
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
      <PaperCard
        title="PaperCard"
        glow={GLOW_NEXT}
        value="$100"
        lines={["per lesson · 30 min", "Earn 100 pts"]}
        cta={{ label: "Get started", onPress: () => undefined }}
        items={[
          { icon: "coach", text: "1:1 with a PGA coach" },
          { icon: "learn", text: "Earn the Shape Shifter badge" },
        ]}
      />
      <ChoiceChip label="Weekends" selected={on} onPress={() => setOn((value) => !value)} />
      <Chip label="Chip" />
      <Chip label="Active" tone="dark" />
      <Toggle label="Remind me" body="A note on this device." on={on} onChange={setOn} />
      <Text kind="heading">Hero avatars</Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <HeroAvatar look="her" skin={2} size={88} float={false} />
        <HeroAvatar look="him" skin={1} size={88} float={false} />
      </View>
      <Text kind="heading">Skill badges</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: 9 }, (_, index) => (
          <SkillBadge key={index} stage={index + 1} state={index < 4 ? "earned" : index === 4 ? "next" : "locked"} width={56} />
        ))}
      </View>
    </Screen>
  );
}
