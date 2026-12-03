import { SingleChoice } from "../src/components/SingleChoice";
import { INTENT_OPTIONS, intentTitle } from "../src/copy";
import { isUnder18 } from "../src/profile";
import { useApp } from "../src/state";

export default function IntentScreen() {
  const { state, today } = useApp();
  const junior = isUnder18(state.profile.birthDate, today);
  return (
    <SingleChoice
      step="intent"
      title={intentTitle(junior)}
      guardian={junior}
      options={INTENT_OPTIONS}
      selected={state.profile.intent}
      apply={(intent) => ({ intent })}
    />
  );
}
