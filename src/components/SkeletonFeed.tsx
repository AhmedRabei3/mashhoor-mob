import { borderRadius, colors, spacing } from "@/theme";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

function SkeletonBox({
  width,
  height,
  style,
  opacity,
}: {
  width?: number | string;
  height: number;
  style?: object;
  opacity: Animated.SharedValue<number>;
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width ?? "100%",
          height,
          borderRadius: borderRadius.md,
          backgroundColor: colors.neutral.lighter,
        },
        style,
        animatedStyle,
      ]}
    />
  );
}

/** A single listing card skeleton */
function ListingCardSkeleton({
  opacity,
}: {
  opacity: Animated.SharedValue<number>;
}) {
  return (
    <View style={styles.card}>
      <SkeletonBox height={230} opacity={opacity} />
      <View style={styles.cardBody}>
        <SkeletonBox height={16} width="70%" opacity={opacity} />
        <SkeletonBox height={12} width="45%" opacity={opacity} />
        <SkeletonBox height={14} width="30%" opacity={opacity} />
      </View>
    </View>
  );
}

interface SkeletonFeedProps {
  count?: number;
}

export function SkeletonFeed({ count = 4 }: SkeletonFeedProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.4, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      -1, // infinite
      true, // reverse
    );
  }, [opacity]);

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} opacity={opacity} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.lg,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardBody: {
    padding: spacing.md,
    gap: spacing.sm,
  },
});
