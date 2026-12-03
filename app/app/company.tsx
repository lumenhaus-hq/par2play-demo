import { SingleChoice } from "../src/components/SingleChoice";
import { COMPANY_OPTIONS, companyTitle } from "../src/copy";
import { usesJuniorVoice } from "../src/profile";
import { useApp } from "../src/state";

export default function CompanyScreen() {
  const { state, today } = useApp();
  return (
    <SingleChoice
      step="company"
      title={companyTitle(usesJuniorVoice(state.profile, today))}
      options={COMPANY_OPTIONS}
      selected={state.profile.company}
      apply={(company) => ({ company })}
    />
  );
}
