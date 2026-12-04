/** Photographs of Par2Play Somerset, the same files the website uses. */
export const photos = {
  bays: require("../assets/photos/bays.jpg"),
  coach: require("../assets/photos/coach-and-player.jpg"),
  launch: require("../assets/photos/launch-data.jpg"),
  grip: require("../assets/photos/grip-lesson.jpg"),
  juniors: require("../assets/photos/junior-group.jpg"),
  group: require("../assets/photos/group-wave.jpg"),
  lounge: require("../assets/photos/lounge.jpg"),
  storefront: require("../assets/photos/storefront.jpg"),
  party: require("../assets/photos/party.jpg"),
} as const;

/** Golf object cutouts on transparent ground, in place of icons. */
export const cutouts = {
  ball: require("../assets/cutouts/ball.png"),
  tee: require("../assets/cutouts/tee.png"),
  flag: require("../assets/cutouts/flag.png"),
  club: require("../assets/cutouts/club.png"),
  glove: require("../assets/cutouts/glove.png"),
} as const;

export const films = {
  welcome: require("../assets/video/welcome.mp4"),
  welcomePoster: require("../assets/video/welcome-poster.jpg"),
  tour: require("../assets/video/tour.mp4"),
  tourPoster: require("../assets/video/tour-poster.jpg"),
} as const;
