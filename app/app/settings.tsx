import { useRouter } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { SecondaryButton } from "../src/components/Buttons";
import { Screen } from "../src/components/Screen";
import { MOCK_MEMBER } from "../src/member";
import { useApp } from "../src/state";
import { fonts, theme } from "../src/theme";

export default function SettingsScreen() {
  const router = useRouter();
  const { state, redo } = useApp();
  const name = state.member?.name ?? MOCK_MEMBER.name;
  const plan = state.member?.plan ?? MOCK_MEMBER.plan;

  return (
    <Screen
      title="Settings"
      hideBack={false}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/home");
      }}
      footer={
        <SecondaryButton
          label="Redo onboarding"
          onPress={() => {
            redo();
            router.replace("/hello");
          }}
        />
      }
    >
      <Text style={styles.line}>Signed in as {name}</Text>
      <Text style={styles.line}>{plan}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: {
    color: theme.text,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
  },
});
