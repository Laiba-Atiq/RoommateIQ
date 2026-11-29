import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import InfoNote from '../../components/InfoNote';
import { getSeekerProfile } from '../../services/seekerProfile';
import { ROOMS, roomById, withScores } from './data/mock';
import { useRoommateStore } from './RoommateStore';
import { BookingStatus, TabHeader } from './components/Cards';
import HouseholdTools, { InviteCode, TOOL_CARDS } from './components/HouseholdTools';
import { Image } from 'expo-image';
import { useHousehold } from '../../services/household';

// Household: expenses, chores and maintenance for the home you live in.
// Not in a room yet? This is where you join one: your booking requests and
// where they stand, or a way into booking (no dead ends, visibility of status).
// Once you have moved in (or joined with an invite code) the page becomes the hub for the
// three tools: Expenses, Chores and Maintenance (components/HouseholdTools.js).
const TOOLS = [
  { icon: 'cash-multiple', title: 'Expenses', text: 'Split bills and see who owes whom' },
  { icon: 'broom', title: 'Chores', text: 'A fair weekly rota with reminders' },
  { icon: 'wrench-outline', title: 'Maintenance', text: 'Log problems and track them' },
];
const STEPS = ['Find a room you like', 'Tap "Request to book"', 'The owner approves', 'Confirm your move-in'];

export default function RoommateHouseholdScreen({ navigation }) {
  const { bookings, homeRoomId } = useRoommateStore();
  const house = useHousehold();
  const home = homeRoomId ? roomById(homeRoomId) : null;
  const requests = Object.entries(bookings)
    .filter(([, b]) => b.status !== 'Moved in')
    .map(([id, b]) => ({ room: roomById(id), status: b.status }))
    .filter((r) => r.room);
  const top = withScores(ROOMS, getSeekerProfile()?.answers ?? {})[0];
  const joined = house.joined || !!homeRoomId;
  const openRoom = (id) => navigation.navigate('SeekerRoomDetail', { roomId: id });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Household" />
      <ScrollView contentContainerStyle={styles.content}>
        {home ? (
          <>
            <Text style={styles.label}>Your home</Text>
            <RoomRow room={home} status="Moved in" onPress={() => openRoom(home.id)} />
            <InfoNote icon="calendar-outline">
              You're moving in on {home.availableFrom.replace('Available now', 'your agreed date')}. Expenses, chores and maintenance open for you and your housemates on move-in day.
            </InfoNote>
          </>
        ) : house.joined ? null : (
          <>
            <View style={styles.join}>
              <View style={styles.joinHead}>
                <Ionicons name="key-outline" size={22} color={COLORS.deepBurgundy} />
                <Text style={styles.joinTitle}>Join a household</Text>
              </View>
              <Text style={styles.joinText}>You're not in a room yet. Book one and your household tools open up when you move in.</Text>
              <View style={styles.steps}>
                {STEPS.map((s, i) => (
                  <View key={s} style={styles.stepRow}>
                    <View style={styles.num}>
                      <Text style={styles.numText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{s}</Text>
                  </View>
                ))}
              </View>
              <Pressable onPress={() => navigation.navigate('Search', { tab: 'rooms' })} style={({ pressed }) => [styles.primary, pressed && styles.pressed]} accessibilityRole="button">
                <Ionicons name="search" size={18} color={COLORS.white} />
                <Text style={styles.primaryText}>Browse rooms to book</Text>
              </Pressable>
              {top && requests.length === 0 && (
                <Pressable onPress={() => openRoom(top.id)} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
                  <Text style={styles.secondaryText} numberOfLines={1}>
                    Your best match: {top.title}
                    {top.score != null ? ` (${top.score}%)` : ''}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.deepBurgundy} />
                </Pressable>
              )}
            </View>

            {requests.length > 0 && (
              <>
                <Text style={styles.label}>Your booking requests</Text>
                <View style={styles.list}>
                  {requests.map((r) => (
                    <RoomRow key={r.room.id} room={r.room} status={r.status} onPress={() => openRoom(r.room.id)} />
                  ))}
                </View>
              </>
            )}
          </>
        )}

        {joined ? (
          <HouseholdTools navigation={navigation} />
        ) : (
          <>
            <Text style={styles.label}>Household tools</Text>
            <View style={styles.list}>
              {TOOL_CARDS.map((t) => (
                <View key={t.key} style={styles.row} accessible accessibilityLabel={`${t.key}. ${t.text}. Opens on move-in day.`}>
                  <View style={styles.tile}>
                    <Image source={t.icon} style={styles.toolIcon} contentFit="contain" />
                  </View>
                  <View style={styles.text}>
                    <Text style={styles.title}>{t.key}</Text>
                    <Text style={styles.sub}>{t.text}</Text>
                  </View>
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />
                </View>
              ))}
            </View>
            <InviteCode />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RoomRow({ room, status, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`${room.title}. Open room`}>
      <View style={styles.tile}>
        <MaterialCommunityIcons name="bed-outline" size={26} color={COLORS.deepBurgundy} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>{room.title}</Text>
        <Text style={styles.sub} numberOfLines={1}>{room.area} · {room.owner}</Text>
        <BookingStatus status={status} style={styles.statusGap} />
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 100 },
  pressed: { opacity: 0.75 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: COLORS.deepBurgundy, marginTop: 20, marginBottom: 10 },
  list: { gap: 12 },
  join: { padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.deepBurgundy, backgroundColor: COLORS.white },
  joinHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  joinTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  joinText: { fontSize: 14, lineHeight: 20, color: COLORS.muted, marginTop: 6 },
  steps: { gap: 8, marginTop: 12 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  numText: { fontSize: 12, fontWeight: '700', color: COLORS.deepBurgundy },
  stepText: { fontSize: 14, color: COLORS.charcoal },
  primary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14, backgroundColor: COLORS.deepBurgundy, marginTop: 16 },
  primaryText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  secondary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 44, marginTop: 6 },
  secondaryText: { fontSize: 14, fontWeight: '600', color: COLORS.deepBurgundy, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  text: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  toolIcon: { width: 34, height: 34 },
  statusGap: { marginTop: 6 },
});
