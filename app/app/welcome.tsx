import { useRouter } from "expo-router";
import { Button } from "../src/ui";
import { HeroScreen } from "../src/ui/HeroScreen";
import { photos } from "../src/photos";

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <HeroScreen image={photos.swing} mark="Par2Play" title="A bay for your people.">
      <Button label="Take a quick tour" variant="secondary" onPress={() => router.push("/tour")} />
      <Button label="Sign in" variant="ink" onPress={() => router.push("/sign-in")} />
    </HeroScreen>
  );
}
