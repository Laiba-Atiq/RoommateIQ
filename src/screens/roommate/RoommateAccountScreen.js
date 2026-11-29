import { useState } from 'react';
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { getCurrentUser, logout } from '../../services/auth';
import { navigationRef, resetTo } from '../../navigation/navigationRef';
import { clearSeekerProfile, getSeekerProfile } from '../../services/seekerProfile';
import { useFavorites } from '../../services/favorites';
import { useRoommateStore } from './RoommateStore';
import { MY_REVIEWS, averageRating, roomById } from './data/mock';
import { InfoChip, TabHeader } from './components/Cards';
import RoommateKeys from './components/RoommateKeys';
import BasicInfo from '../../components/BasicInfo';
import ConfirmDialog from '../homeowner/components/ConfirmDialog';
import { MenuRow, MenuSection } from '../homeowner/components/AccountParts';
import { useAccount } from '../../services/accountStore';
import { Avatar, StatCard, cardStyle } from '../homeowner/components/HomeParts';

// Account: laid out exactly like the homeowner Account (consistency): profile card,
// your keys, three stat tiles, then grouped menu rows, and Log out last.
//
// HCI notes
//  - Same groups in the same order on both sides: your activity, preferences, support.
//  - Log out asks first (error prevention) and is the only red-outlined button.
//  - Rows are 56 pt tall with an icon and words; counts sit on the right.
export default function RoommateAccountScreen({ navigation }) {
  const user = getCurrentUser();
  const { profile: me, settings } = useAccount();
  const { homeRoomId, bookings, conversations } = useRoommateStore();
  const homeRoom = homeRoomId ? roomById(homeRoomId) : null;
  const profile = getSeekerProfile();
  const { ids } = useFavorites();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const name = me.name || user?.name || 'You';
  const who = { student: 'Student', working: 'Working professional' }[profile?.category] ?? profile?.otherText ?? 'Room seeker';
  const pending = profile?.verification === 'pending';
  const bookingCount = Object.keys(bookings).length;
  const quizDone = !!profile?.answers && Object.keys(profile.answers).length > 0;
  const go = (screen, params) => navigation.navigate(screen, params);

  const onLogout = () => {
    setConfirmLogout(false);
    logout();
    resetTo('Welcome');
  };
  const invite = () =>
    Share.share({ message: 'I find rooms and compatible roommates on RoommateIQ. Give it a try!' }).catch(() => {});

  const stats = [
    { key: 'saved', icon: 'heart-outline', value: String(ids.length), label: 'Saved', to: 'Favourites' },
    { key: 'chats', icon: 'chatbubble-outline', value: String(conversations.length), label: 'Chats', to: 'Messages' },
    { key: 'bookings', icon: 'key-outline', value: String(bookingCount), label: 'Bookings', to: 'Household' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Account" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <Pressable
          onPress={() => go('EditProfile')}
          style={({ pressed }) => [styles.profile, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${name}, ${me.email}, ${who}. Edit profile`}
        >
          <Avatar name={name} size={60} />
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <Text style={styles.email} numberOfLines={1}>{me.email}</Text>
            <View style={styles.badges}>
              <View style={styles.role}>
                <Text style={styles.roleText}>{who}</Text>
              </View>
              <InfoChip icon={pending ? 'time-outline' : 'shield-outline'} text={pending ? 'Pending' : 'Not verified'} />
            </View>
          </View>
          <View style={styles.edit}>
            <Ionicons name="create-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.editText}>Edit</Text>
          </View>
        </Pressable>

        <BasicInfo
          age={me.age}
          gender={me.gender}
          city={me.city || profile?.place}
          rating={averageRating(MY_REVIEWS)}
          reviewCount={MY_REVIEWS.length}
        />

        {/* Roommate ID + room key (tilts with the phone) */}
        <RoommateKeys
          name={name}
          email={me.email}
          who={who}
          place={profile?.place}
          verification={profile?.verification}
          quizDone={quizDone}
          saved={ids.length}
          home={homeRoom}
        />

        <View style={styles.stats}>
          {stats.map((s) => (
            <StatCard key={s.key} icon={s.icon} value={s.value} label={s.label} onPress={() => go(s.to)} />
          ))}
        </View>

        <MenuSection title="Your search">
          <MenuRow icon="heart-outline" label="Favourites" value={ids.length ? String(ids.length) : undefined} onPress={() => go('Favourites')} />
          <MenuRow
            icon="refresh-outline"
            label="Retake compatibility quiz"
            onPress={() => {
              clearSeekerProfile();
              navigationRef.navigate('SeekerSetup');
            }}
          />
          <MenuRow icon="gift-outline" label="Invite a friend" onPress={invite} last />
        </MenuSection>

        <MenuSection title="Preferences">
          <MenuRow icon="swap-horizontal-outline" label="Switch to List a room" onPress={() => resetTo('HomeownerApp')} />
          <MenuRow icon="accessibility-outline" label="Accessibility" onPress={() => navigationRef.navigate('Accessibility')} />
          <MenuRow icon="settings-outline" label="Settings" onPress={() => go('Settings')} />
          <MenuRow icon="language-outline" label="Language" value={settings.language} onPress={() => go('Language')} last />
        </MenuSection>

        <MenuSection title="Support">
          <MenuRow icon="help-circle-outline" label="Help centre" onPress={() => go('Help')} />
          <MenuRow icon="mail-outline" label="Contact us" onPress={() => Linking.openURL('mailto:support@roommateiq.app')} />
          <MenuRow icon="document-text-outline" label="Terms & privacy" onPress={() => go('Info', { page: 'terms' })} last />
        </MenuSection>

        <Pressable
          onPress={() => setConfirmLogout(true)}
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.vermilion} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

      </ScrollView>

      <ConfirmDialog
        visible={confirmLogout}
        icon="log-out-outline"
        title="Log out?"
        message="You'll need your email and password to log back in."
        confirmLabel="Log out"
        onConfirm={onLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingTop: 4, paddingBottom: 100 }, // room for the floating tab bar
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },

  profile: { ...cardStyle, flexDirection: 'row', alignItems: 'center', padding: 16 },
  name: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  email: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  role: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: COLORS.softCyan },
  roleText: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal },
  edit: { alignItems: 'center', gap: 2, paddingLeft: 8, minWidth: 44 },
  editText: { fontSize: 12, fontWeight: '600', color: COLORS.deepBurgundy },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  verifiedText: { fontSize: 12, fontWeight: '700', color: COLORS.deepBurgundy },

  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },

  logout: { marginTop: 28, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.vermilion, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  logoutText: { fontSize: 16, fontWeight: '600', color: COLORS.vermilion },
});
