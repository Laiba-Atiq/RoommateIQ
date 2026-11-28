import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { getCurrentUser, logout } from '../../services/auth';
import { navigationRef, resetTo } from '../../navigation/navigationRef';
import { clearSeekerProfile, getSeekerProfile } from '../../services/seekerProfile';
import { useFavorites } from '../../services/favorites';
import { TabHeader } from './components/Cards';
import RoommateKeys from './components/RoommateKeys';
import { useRoommateStore } from './RoommateStore';
import { roomById } from './data/mock';

// Account: who you are, your saved items, and the housekeeping rows.
// Settings are built next. Log out sits last and is visually separate.
export default function RoommateAccountScreen({ navigation }) {
  const user = getCurrentUser();
  const { homeRoomId } = useRoommateStore();
  const homeRoom = homeRoomId ? roomById(homeRoomId) : null;
  const profile = getSeekerProfile();
  const { ids } = useFavorites();
  const name = user?.name ?? 'You';
  const who = { student: 'Student', working: 'Working professional' }[profile?.category] ?? profile?.otherText ?? 'Room seeker';
  const verified = profile?.verification === 'pending' ? 'Verification pending' : 'Not verified yet';

  const rows = [
    { icon: 'heart-outline', label: 'Favourites', hint: ids.length ? String(ids.length) : '', onPress: () => navigation.navigate('Favourites') },
    { icon: 'refresh-outline', label: 'Retake compatibility quiz', onPress: () => { clearSeekerProfile(); navigationRef.navigate('SeekerSetup'); } },
    { icon: 'swap-horizontal-outline', label: 'Switch to List a room', onPress: () => resetTo('HomeownerApp') },
    { icon: 'mail-outline', label: 'Contact us', onPress: () => Linking.openURL('mailto:support@roommateiq.app') },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Account" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
          </View>
          <View style={styles.text}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.sub}>{user?.email ?? who}</Text>
            {(user?.age || user?.city) && (
              <Text style={styles.sub}>{[user.age && `${user.age} years old`, user.city].filter(Boolean).join(' · ')}</Text>
            )}
            <View style={styles.status}>
              <Ionicons name={profile?.verification === 'pending' ? 'time-outline' : 'shield-outline'} size={15} color={COLORS.muted} />
              <Text style={styles.statusText}>{who} · {verified}</Text>
            </View>
          </View>
        </View>

        {/* Roommate ID + room key (tilts with the phone). The room key unlocks once you move in. */}
        <RoommateKeys
          name={name}
          email={user?.email}
          who={who}
          place={profile?.place}
          verification={profile?.verification}
          quizDone={!!profile?.answers && Object.keys(profile.answers).length > 0}
          saved={ids.length}
          home={homeRoom}
        />

        <View style={styles.group}>
          {rows.map((r, i) => (
            <Pressable
              key={r.label}
              onPress={r.onPress}
              accessibilityRole="button"
              accessibilityLabel={r.hint ? `${r.label}, ${r.hint}` : r.label}
              style={({ pressed }) => [styles.row, i > 0 && styles.rowLine, pressed && styles.pressed]}
            >
              <Ionicons name={r.icon} size={22} color={COLORS.deepBurgundy} />
              <Text style={styles.rowText}>{r.label}</Text>
              {!!r.hint && <Text style={styles.hint}>{r.hint}</Text>}
              <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => {
            logout();
            resetTo('Welcome');
          }}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
        >
          <Ionicons name="log-out-outline" size={22} color={COLORS.deepBurgundy} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 22, fontWeight: '700', color: COLORS.deepBurgundy },
  text: { flex: 1 },
  name: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  statusText: { fontSize: 13, color: COLORS.muted },
  group: { marginTop: 16, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white, overflow: 'hidden' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  rowLine: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  rowText: { flex: 1, fontSize: 16, color: COLORS.charcoal },
  hint: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  pressed: { backgroundColor: COLORS.burgundyTint },
  logout: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  logoutText: { fontSize: 16, fontWeight: '700', color: COLORS.deepBurgundy },
});
