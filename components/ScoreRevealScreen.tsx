import React, { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import ScoreCounter from './ScoreCounter';
import ComboStreakBadge from './ComboStreakBadge';
import RankReveal from './RankReveal';
import ShareButton from './ShareButton';
import ConfettiCanvas from './ConfettiCanvas';

interface GameResult {
  score: number;
  streak: number;
  rank: number;
  totalPlayers: number;
}

interface ScoreRevealScreenProps {
  result: GameResult;
}

export default function ScoreRevealScreen({ result }: ScoreRevealScreenProps) {
  const [scoreComplete, setScoreComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const headerOpacity = useSharedValue(0);

  // Fade in the header immediately
  React.useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.ease) });
  }, []);

  const handleScoreComplete = useCallback(() => {
    setScoreComplete(true);
    setShowConfetti(true);
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header */}
        <Animated.View style={[styles.headerRow, headerStyle]}>
          <Animated.Text style={styles.gameOver}>Game Over</Animated.Text>
          <Animated.Text style={styles.duel}>Math Duel Ended</Animated.Text>
        </Animated.View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Score counter — Feature 1 */}
        <ScoreCounter targetScore={result.score} onComplete={handleScoreComplete} />

        {/* Combo streak badge — Feature 2 */}
        <ComboStreakBadge streak={result.streak} />

        {/* Rank reveal — Feature 3, staggered 200ms after score finishes */}
        {scoreComplete && (
          <RankReveal
            rank={result.rank}
            totalPlayers={result.totalPlayers}
            delay={200}
          />
        )}

        {/* Share button — Feature 4 */}
        <ShareButton score={result.score} rank={result.rank} />

        <Animated.Text style={styles.footer}>Plays on Matiks</Animated.Text>
      </ScrollView>

      {/* Confetti burst — Bonus Feature 5, fires when score finishes */}
      {showConfetti && <ConfettiCanvas />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D0D1A',
  },
  content: {
    paddingTop: 64,
    paddingBottom: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  headerRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  gameOver: {
    fontSize: 13,
    color: '#666',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  duel: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginTop: 4,
  },
  divider: {
    width: '60%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16,
  },
  footer: {
    fontSize: 12,
    color: '#444',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 16,
  },
});
