import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface ComboStreakBadgeProps {
  streak: number;
}

export default function ComboStreakBadge({ streak }: ComboStreakBadgeProps) {
  const badgeScale = useSharedValue(0);
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);

  useEffect(() => {
    // Badge entry: 0 → 1.15 → 1.0 bounce
    badgeScale.value = withSequence(
      withSpring(1.15, { damping: 6, stiffness: 180 }),
      withSpring(1.0, { damping: 12, stiffness: 200 })
    );

    // Flame looping pulse: scale + opacity
    flameScale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    flameOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
    opacity: flameOpacity.value,
  }));

  return (
    <Animated.View style={[styles.badge, badgeStyle]}>
      <Animated.Text style={[styles.flame, flameStyle]}>🔥</Animated.Text>
      <View style={styles.textGroup}>
        <Animated.Text style={styles.streakNumber}>{streak}</Animated.Text>
        <Animated.Text style={styles.streakLabel}> Combo Streak!</Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 100, 0, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 140, 0, 0.6)',
    borderRadius: 40,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignSelf: 'center',
    marginVertical: 12,
    gap: 6,
  },
  flame: {
    fontSize: 28,
  },
  textGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  streakNumber: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FF8C00',
  },
  streakLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF8C00',
  },
});
