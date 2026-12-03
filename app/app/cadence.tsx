import { SingleChoice } from "../src/components/SingleChoice";
import { CADENCE_OPTIONS } from "../src/copy";
import { useApp } from "../src/state";

export default function CadenceScreen() {
  const { state } = useApp();
  return (
    <SingleChoice
      step="cadence"
      title="Same time each week?"
      options={CADENCE_OPTIONS}
      selected={state.profile.cadence}
      apply={(cadence) => ({ cadence })}
    />
  );
}
