import { MultiChoice } from "../src/components/MultiChoice";
import { FOCUS_OPTIONS, focusTitle } from "../src/copy";
import { FOCUS_MAX, usesJuniorVoice } from "../src/profile";
import { useApp } from "../src/state";

export default function FocusScreen() {
  const { state, today } = useApp();
  return (
    <MultiChoice
      step="focus"
      title={focusTitle(usesJuniorVoice(state.profile, today))}
      options={FOCUS_OPTIONS}
      selected={state.profile.focus}
      max={FOCUS_MAX}
      apply={(focus) => ({ focus })}
    />
  );
}
