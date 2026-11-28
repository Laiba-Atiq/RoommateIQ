import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import TextLink from '../../components/TextLink';
import { getCurrentUser } from '../../services/auth';
import { getSeekerProfile } from '../../services/seekerProfile';
import { PEOPLE, ROOMS, withScores } from './data/mock';
import { useRoommateStore } from './RoommateStore';
import { FeaturedCard, FeaturedPersonCard, TabHeader } from './components/Cards';

// Home: your best matches. The bell (top right) opens notifications, with a
// count badge (number + icon, not colour alone).
export default function RoommateHomeScreen({ navigation }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const rooms = withScores(ROOMS, mine).slice(0, 2);
  const people = withScores(PEOPLE, mine).slice(0, 3);
  const { unreadNotifications: unread } = useRoommateStore();
  const first = getCurrentUser()?.name?.split(' ')[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader
        title={first ? `Hi, ${first}` : 'Home'}
        right={
          <Pressable
            onPress={() => navigation.navigate('Notifications')}
            accessibilityRole="button"
            accessibilityLabel={`Notifications, ${unread} new`}
            style={styles.bell}
          >
            <Ionicons name="notifications-outline" size={26} color={COLORS.charcoal} />
            {unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread}</Text>
              </View>
            )}
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionRow}>
          <Text style={styles.section}>Rooms for you</Text>
          <TextLink title="See all" onPress={() => navigation.navigate('Search')} />
        </View>
        <View style={styles.list}>{rooms.map((r) => <FeaturedCard key={r.id} room={r} onPress={() => navigation.navigate('SeekerRoomDetail', { roomId: r.id })} />)}</View>

        <View style={styles.sectionRow}>
          <Text style={styles.section}>People who fit you</Text>
          <TextLink title="See all" onPress={() => navigation.navigate('Search')} />
        </View>
        <View style={styles.list}>{people.map((p) => <FeaturedPersonCard key={p.id} person={p} onPress={() => navigation.navigate('PersonProfile', { personId: p.id })} />)}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  section: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  list: { gap: 16, marginBottom: 12 },
  bell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 4, right: 2, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  badgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
});
