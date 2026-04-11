import { StyleSheet, View } from 'react-native';
import ScoreRevealScreen from '@/components/ScoreRevealScreen';

// Mock game result — swap with real data from your game engine
const MOCK_RESULT = {
  score: 2840,
  streak: 7,
  rank: 3,
  totalPlayers: 1200,
};

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <ScoreRevealScreen result={MOCK_RESULT} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
