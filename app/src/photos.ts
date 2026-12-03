export const photos = {
  swing: require("../assets/photos/welcome.jpg"),
  green: require("../assets/photos/bay.jpg"),
  iron: require("../assets/photos/coach.jpg"),
} as const;

export const photoCredit = [
  {
    file: "welcome.jpg",
    use: "Welcome and swing evaluation",
    href: "https://unsplash.com/photos/1535131749006-b7f58c99034b",
  },
  {
    file: "bay.jpg",
    use: "Bay and events",
    href: "https://unsplash.com/photos/1587174486073-ae5e5cff23aa",
  },
  {
    file: "coach.jpg",
    use: "Lessons and coaching",
    href: "https://unsplash.com/photos/1593111774240-d529f12cf4bb",
  },
] as const;
