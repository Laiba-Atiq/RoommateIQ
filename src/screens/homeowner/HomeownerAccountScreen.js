import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import { logout } from '../../services/auth';
import { navigationRef, resetTo } from '../../navigation/navigationRef';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import ConfirmDialog from './components/ConfirmDialog';
import { MenuRow, MenuSection } from './components/AccountParts';
import KeysSection from './components/KeysSection';
import BasicInfo from '../../components/BasicInfo';
import { Avatar, StatCard, cardStyle } from './components/HomeParts';
import { average, reviews, summary } from './data/mockData';

// Account tab: your profile, hosting tools, settings, help, and log out.
export default function HomeownerAccountScreen({ navigation }) {
  const { profile, rooms, settings, activeRequestsCount } = useHomeownerStore();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const go = (screen, params) => goTo(navigation, screen, params);

  const onLogout = () => {
    setConfirmLogout(false);
    logout();
    resetTo('Welcome');
  };

  const invite = () =>
    Share.share({
      message: 'I list my rooms on RoommateIQ — it makes finding good tenants easy. Give it a try!',
    }).catch(() => {});

  const stats = [
    { key: 'listings', icon: 'bed-outline', value: String(rooms.length), label: 'Listings', to: 'Rooms' },
    { key: 'requests', icon: 'construct-outline', value: String(activeRequestsCount), label: 'Requests', to: 'Maintenance' },
    { key: 'earned', icon: 'wallet-outline', value: `${Math.round(summary.rentCollected / 1000)}k`, label: `${summary.month.slice(0, 3)} rent`, to: 'Earnings' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader title="Account" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <Pressable
          onPress={() => go('EditProfile')}
          style={({ pressed }) => [styles.profile, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${profile.name}, ${profile.email}. Edit profile`}
        >
          <Avatar name={profile.name} size={60} />
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={1}>
              {profile.name}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {profile.email}
            </Text>
            <View style={styles.badges}>
              <View style={styles.role}>
                <Text style={styles.roleText}>Homeowner</Text>
              </View>
              {profile.verified.length > 0 && (
                <View style={styles.verified}>
                  <Ionicons name="shield-checkmark" size={13} color={COLORS.success} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.edit}>
            <Ionicons name="create-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.editText}>Edit</Text>
          </View>
        </Pressable>

        <BasicInfo age={profile.age} gender={profile.gender} city={profile.city} rating={average(reviews)} reviewCount={reviews.length} />

        {/* Master key + one key per room (tilts with the phone) */}
        <KeysSection profile={profile} rooms={rooms} />

        <View style={styles.stats}>
          {stats.map((s) => (
            <StatCard key={s.key} icon={s.icon} value={s.value} label={s.label} onPress={() => go(s.to)} />
          ))}
        </View>

        <MenuSection title="Hosting">
          <MenuRow icon="wallet-outline" label="Earnings & payouts" onPress={() => go('Earnings')} />
          <MenuRow icon="bed-outline" label="My listings" value={String(rooms.length)} onPress={() => go('Rooms')} />
          <MenuRow icon="star-outline" label="Reviews of my rooms" onPress={() => go('Reviews')} />
          <MenuRow icon="gift-outline" label="Invite a homeowner" onPress={invite} last />
        </MenuSection>

        <MenuSection title="Preferences">
          <MenuRow
            icon="swap-horizontal-outline"
            label="Switch to Find a room"
            onPress={() => resetTo('RoommateApp')}
          />
          <MenuRow icon="accessibility-outline" label="Accessibility" onPress={() => navigationRef.navigate('Accessibility')} />
          <MenuRow icon="settings-outline" label="Settings" onPress={() => go('Settings')} />
          <MenuRow icon="language-outline" label="Language" value={settings.language} onPress={() => go('Language')} last />
        </MenuSection>

        <MenuSection title="Support">
          <MenuRow icon="help-circle-outline" label="Help centre" onPress={() => go('Help')} />
          <MenuRow icon="document-text-outline" label="Terms & privacy" onPress={() => go('Info', { page: 'terms' })} last />
        </MenuSection>

        <Pressable
          onPress={() => setConfirmLogout(true)}
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
          accessibilityRole="button"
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
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: COLORS.success,
    backgroundColor: COLORS.successTint,
  },
  verifiedText: { fontSize: 12, fontWeight: '700', color: COLORS.success },
  edit: { alignItems: 'center', gap: 2, paddingLeft: 8, minWidth: 44 },
  editText: { fontSize: 12, fontWeight: '600', color: COLORS.deepBurgundy },

  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },

  logout: {
    marginTop: 28,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.vermilion,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 16, fontWeight: '600', color: COLORS.vermilion },
});
