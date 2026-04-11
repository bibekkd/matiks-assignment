import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  runOnJS,
  useDerivedValue,
  useAnimatedProps,
} from 'react-native-reanimated';

interface ScoreCounterProps {
  targetScore: number;
  onComplete?: () => void;
}

// Animated text via animatedProps requires AnimatedText with animatedProps support.
// We drive a shared numeric value and display via a JS-thread callback using
// runOnJS so the label stays on the JS side without setState inside worklets.

export default function ScoreCounter({ targetScore, onComplete }: ScoreCounterProps) {
  const progress = useSharedValue(0);
  const scale = useSharedValue(1);
  const [displayScore, setDisplayScore] = React.useState(0);

  // Update the displayed number from UI thread via runOnJS – this is the
  // approved pattern: runOnJS bridges back to JS, no setState inside worklet.
  const updateDisplay = (val: number) => {
    setDisplayScore(Math.round(val));
  };

  const notifyComplete = () => {
    onComplete?.();
  };

  useDerivedValue(() => {
    runOnJS(updateDisplay)(progress.value * targetScore);
  });

  useEffect(() => {
    // Tick-up with slight overshoot then settle
    progress.value = withSequence(
      withTiming(1.08, {
        duration: 1800,
        easing: Easing.out(Easing.cubic),
      }),
      withSpring(1.0, { damping: 12, stiffness: 120 }, (finished) => {
        if (finished) runOnJS(notifyComplete)();
      })
    );

    // Scale pulse when hitting overshoot peak
    scale.value = withSequence(
      withTiming(1, { duration: 1800 }),
      withSpring(1.12, { damping: 8, stiffness: 200 }),
      withSpring(1.0, { damping: 14, stiffness: 180 })
    );
  }, []);

  const animatedScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.label, animatedScaleStyle]}>
        {displayScore.toLocaleString()}
      </Animated.Text>
      <Animated.Text style={styles.subtitle}>points</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 24,
  },
  label: {
    fontSize: 72,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: -2,
    textShadowColor: 'rgba(255,215,0,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: 18,
    color: '#aaa',
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: 4,
  },
});
