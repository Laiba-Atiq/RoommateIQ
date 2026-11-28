import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { getSeekerProfile } from '../../services/seekerProfile';
import { useFavorites } from '../../services/favorites';
import { PEOPLE, ROOMS, withScores } from './data/mock';
import { FeaturedCard, FeaturedPersonCard } from './components/Cards';

// Everything you've saved with the heart. Tapping the heart again removes it.
export default function FavouritesScreen({ navigation }) {
  const { has } = useFavorites();
  const mine = getSeekerProfile()?.answers ?? {};
  const rooms = withScores(ROOMS, mine).filter((r) => has(r.id));
  const people = withScores(PEOPLE, mine).filter((p) => has(p.id));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Favourites" onBack={() => navigation.goBack()} />
        {rooms.length + people.length === 0 ? (
          <Text style={styles.empty}>Nothing saved yet. Tap the heart on a room or person to keep them here.</Text>
        ) : (
          <View style={styles.list}>
            {rooms.map((r) => <FeaturedCard key={r.id} room={r} onPress={() => navigation.navigate('SeekerRoomDetail', { roomId: r.id })} />)}
            {people.map((p) => <FeaturedPersonCard key={p.id} person={p} onPress={() => navigation.navigate('PersonProfile', { personId: p.id })} />)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 24 },
  list: { gap: 16 },
  empty: { fontSize: 15, lineHeight: 22, color: COLORS.muted },
});
