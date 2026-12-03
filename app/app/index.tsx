import { useRouter } from "expo-router";
import { useEffect } from "react";
import { hrefFor, resumeStep } from "../src/flow";
import { useApp } from "../src/state";
import { Screen } from "../src/ui";

const SPLASH_MS = 1000;

export default function SplashScreen() {
  const router = useRouter();
  const { hydrated, state } = useApp();
  const resume = resumeStep({
    contact: state.contact,
    hasMember: state.member !== null,
    profile: state.profile,
    answered: state.answered,
    onboardingComplete: state.onboardingComplete,
  });
  const destination = resume === "sign-in" ? "/welcome" : hrefFor(resume);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => router.replace(destination), SPLASH_MS);
    return () => clearTimeout(timer);
  }, [destination, hydrated, router]);

  return <Screen title="Par2Play" canvas="ink" center requireMember={false} hideBack />;
}
