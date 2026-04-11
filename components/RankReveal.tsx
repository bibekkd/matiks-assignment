import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

interface RankRevealProps {
  rank: number;
  totalPlayers: number;
  /** Delay in ms before animation starts (PRD: 200ms after score completes) */
  delay?: number;
}

export default function RankReveal({ rank, totalPlayers, delay = 200 }: RankRevealProps) {
  const translateY = useSharedValue(60);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 550, easing: Easing.out(Easing.cubic) })
    );
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.ease) })
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const suffix = rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th';

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Animated.Text style={styles.rankLabel}>Your Rank</Animated.Text>
      <Animated.Text style={styles.rankValue}>
        #{rank}
        <Animated.Text style={styles.suffix}>{suffix}</Animated.Text>
      </Animated.Text>
      <Animated.Text style={styles.outOf}>
        of {totalPlayers.toLocaleString()} players
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  rankLabel: {
    fontSize: 13,
    color: '#888',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  rankValue: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 60,
  },
  suffix: {
    fontSize: 24,
    fontWeight: '700',
    color: '#aaa',
  },
  outOf: {
    fontSize: 15,
    color: '#888',
    marginTop: 2,
  },
});
