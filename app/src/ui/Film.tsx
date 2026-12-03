import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { Pause, Play, Volume2, VolumeX } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { usePrefersReducedMotion } from "../motion";
import { enterEase } from "./Rise";
import { Tap } from "./Tap";
import { Text } from "./Text";
import { color, radius, space } from "./tokens";

/** Muted looping footage behind a screen. Holds on the poster under reduced motion. */
export function BackgroundFilm({ source, poster }: { source: number; poster: number }) {
  const reduce = usePrefersReducedMotion();
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = true;
    instance.muted = true;
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });

  useEffect(() => {
    if (reduce) player.pause();
    else player.play();
  }, [player, reduce]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <Image source={poster} style={styles.fill} resizeMode="cover" />
      {reduce ? null : (
        <VideoView
          player={player}
          style={[styles.fill, !isPlaying && styles.hidden]}
          contentFit="cover"
          nativeControls={false}
          playsInline
        />
      )}
    </View>
  );
}

function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `0:${String(whole).padStart(2, "0")}`;
}

/** The venue tour: plays muted on arrival, sound on request. */
export function TourFilm({ source, poster, label }: { source: number; poster: number; label: string }) {
  const reduce = usePrefersReducedMotion();
  const player = useVideoPlayer(source, (instance) => {
    instance.loop = false;
    instance.muted = true;
    instance.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const { muted } = useEvent(player, "mutedChange", { muted: player.muted });
  const { currentTime } = useEvent(player, "timeUpdate", {
    currentTime: 0,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
    bufferedPosition: 0,
  });
  const [duration, setDuration] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!reduce) player.play();
  }, [player, reduce]);

  useEffect(() => {
    if (player.duration > 0) setDuration(player.duration);
  }, [currentTime, player]);

  useEffect(() => {
    const share = duration > 0 ? Math.min(1, currentTime / duration) : 0;
    progress.value = withTiming(share, { duration: reduce ? 0 : 250, easing: enterEase });
  }, [currentTime, duration, progress, reduce]);

  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));
  const ended = duration > 0 && currentTime >= duration - 0.3 && !isPlaying;

  return (
    <View style={styles.frame} accessibilityLabel={label}>
      <Image source={poster} style={styles.fill} resizeMode="cover" accessibilityLabel="" />
      <VideoView
        player={player}
        style={[styles.fill, !isPlaying && currentTime === 0 && styles.hidden]}
        contentFit="cover"
        nativeControls={false}
        playsInline
      />
      <View style={styles.controls}>
        <Tap
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? "Pause tour" : ended ? "Replay tour" : "Play tour"}
          onPress={() => {
            if (isPlaying) {
              player.pause();
              return;
            }
            if (ended) player.currentTime = 0;
            player.play();
          }}
          style={styles.play}
          hoverStyle={styles.playHover}
        >
          {isPlaying ? (
            <Pause color={color.onLime} size={20} strokeWidth={2.6} fill={color.onLime} />
          ) : (
            <Play color={color.onLime} size={20} strokeWidth={2.6} fill={color.onLime} />
          )}
        </Tap>
        <View style={styles.time}>
          <Text kind="caption" tone="onSheet">
            {`${clock(currentTime)} / ${clock(duration || 29)}`}
          </Text>
        </View>
        <View style={styles.spacer} />
        <Tap
          accessibilityRole="button"
          accessibilityLabel={muted ? "Turn sound on" : "Turn sound off"}
          onPress={() => {
            player.muted = !player.muted;
          }}
          style={styles.sound}
          hoverStyle={styles.soundHover}
        >
          {muted ? <VolumeX color={color.ink} size={20} strokeWidth={2.2} /> : <Volume2 color={color.ink} size={20} strokeWidth={2.2} />}
        </Tap>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.trackFill, bar]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  hidden: { opacity: 0 },
  frame: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: radius.image,
    overflow: "hidden",
    backgroundColor: color.sheet,
    borderWidth: 1,
    borderColor: color.line,
  },
  controls: {
    position: "absolute",
    left: space[3],
    right: space[3],
    bottom: space[3] + 4,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
  },
  play: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: color.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  playHover: { backgroundColor: color.limeHover },
  time: {
    backgroundColor: "rgba(2,8,6,0.8)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  spacer: { flex: 1 },
  sound: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: "rgba(2,8,6,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  soundHover: { backgroundColor: "rgba(2,8,6,0.9)" },
  track: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 4,
    backgroundColor: "rgba(245,247,250,0.18)",
    overflow: "hidden",
  },
  trackFill: { width: "100%", height: "100%", backgroundColor: color.lime, transformOrigin: "left" },
});
