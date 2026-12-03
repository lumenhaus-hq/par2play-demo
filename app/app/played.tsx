import { SingleChoice } from "../src/components/SingleChoice";
import { EXPERIENCE_OPTIONS, playedTitle } from "../src/copy";
import { usesJuniorVoice } from "../src/profile";
import { useApp } from "../src/state";

export default function PlayedScreen() {
  const { state, today } = useApp();
  return (
    <SingleChoice
      step="played"
      title={playedTitle(usesJuniorVoice(state.profile, today))}
      options={EXPERIENCE_OPTIONS}
      selected={state.profile.experience}
      apply={(experience) => ({ experience })}
    />
  );
}
