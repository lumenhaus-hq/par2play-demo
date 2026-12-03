import { useRouter } from "expo-router";
import { useState } from "react";
import { CATALOG } from "../src/catalog";
import { photos } from "../src/photos";
import { Button, Card, Screen } from "../src/ui";

const slides = [
  {
    title: "A bay, when you want it.",
    image: photos.green,
    chips: ["Up next", `$${CATALOG.bay.amount}/hour`, "Somerset"],
  },
  {
    title: "A coach in the bay.",
    image: photos.iron,
    chips: [CATALOG.lessons.coaches[0], `$${CATALOG.lessons.amount} · ${CATALOG.lessons.minutes} min`],
  },
] as const;

export default function TourScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = slides[index] ?? slides[0];
  const last = index === slides.length - 1;
  return (
    <Screen
      title={slide.title}
      requireMember={false}
      onBack={() => (index === 0 ? router.back() : setIndex(0))}
      footer={
        last ? (
          <Button label="Sign in" variant="ink" onPress={() => router.push("/sign-in")} />
        ) : (
          <Button label="Continue" onPress={() => setIndex(1)} />
        )
      }
    >
      <Card image={slide.image} chips={[...slide.chips]} />
    </Screen>
  );
}
