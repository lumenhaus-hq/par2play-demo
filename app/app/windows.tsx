import { MultiChoice } from "../src/components/MultiChoice";
import { WINDOW_OPTIONS, windowsTitle } from "../src/copy";
import { usesJuniorVoice } from "../src/profile";
import { useApp } from "../src/state";

export default function WindowsScreen() {
  const { state, today } = useApp();
  const junior = usesJuniorVoice(state.profile, today);
  return (
    <MultiChoice
      step="windows"
      title={windowsTitle(junior)}
      hint="Pick any that fit."
      options={WINDOW_OPTIONS}
      selected={state.profile.windows}
      apply={(windows) => ({ windows })}
    />
  );
}
