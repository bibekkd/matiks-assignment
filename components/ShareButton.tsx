import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View, Share } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';

interface ShareButtonProps {
  score: number;
  rank: number;
}

export default function ShareButton({ score, rank }: ShareButtonProps) {
  const shimmerX = useSharedValue(-1);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    // Shimmer glint runs on a loop
    shimmerX.value = withRepeat(
      withTiming(2, { duration: 1600, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => {
    const translateX = interpolate(shimmerX.value, [-1, 2], [-200, 200]);
    return {
      transform: [{ translateX }],
    };
  });

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const handlePressIn = () => {
    pressScale.value = withSpring(0.93, { damping: 12, stiffness: 300 });
  };

  const handlePressOut = () => {
    pressScale.value = withSpring(1.0, { damping: 10, stiffness: 260 });
  };

  const handleShare = () => {
    const suffix = rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th';
    Share.share({
      message: `I just scored ${score.toLocaleString()} points and ranked #${rank}${suffix} on Matiks! Can you beat me? 🔥`,
    });
  };

  return (
    <Animated.View style={[styles.wrapper, buttonStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handleShare}
        style={styles.pressable}
      >
        <View style={styles.button}>
          {/* Shimmer overlay clipped to button */}
          <View style={styles.shimmerClip} pointerEvents="none">
            <Animated.View style={[styles.shimmer, shimmerStyle]} />
          </View>
          <Animated.Text style={styles.label}>Share Result</Animated.Text>
          <Animated.Text style={styles.icon}>  ↗</Animated.Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    marginVertical: 24,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  pressable: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 16,
    overflow: 'hidden',
  },
  shimmerClip: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: 16,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 60,
    backgroundColor: 'rgba(255,255,255,0.18)',
    transform: [{ skewX: '-20deg' }],
  },
  label: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  icon: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '800',
  },
});
