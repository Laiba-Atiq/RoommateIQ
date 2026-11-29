import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { logout } from '../../services/auth';
import { resetTo } from '../../navigation/navigationRef';
import { useAccount } from '../../services/accountStore';
import goTo from './goTo';
import ConfirmDialog from './components/ConfirmDialog';
import { MenuRow, MenuSection } from './components/AccountParts';

const OWNER_NOTIFICATIONS = [
  { key: 'messages', icon: 'chatbubbles-outline', label: 'Messages', hint: 'New messages from tenants' },
  { key: 'maintenance', icon: 'construct-outline', label: 'Maintenance requests', hint: 'When a tenant reports a problem' },
  { key: 'rent', icon: 'cash-outline', label: 'Rent payments', hint: 'Payments received and reminders' },
  { key: 'reviews', icon: 'star-outline', label: 'Reviews', hint: 'When someone reviews your room' },
  { key: 'offers', icon: 'megaphone-outline', label: 'Tips & offers', hint: 'Occasional news from RoommateIQ' },
];

const OWNER_PRIVACY = [
  { key: 'showPhone', icon: 'call-outline', label: 'Show my phone number to tenants', hint: 'Off: tenants contact you in Messages' },
  { key: 'showInSearch', icon: 'search-outline', label: 'Show my listings in search', hint: 'Off: only people with a link can see them' },
  { key: 'shareUsage', icon: 'analytics-outline', label: 'Share usage data', hint: 'Anonymous, helps us improve the app' },
];

const SEEKER_NOTIFICATIONS = [
  { key: 'messages', icon: 'chatbubbles-outline', label: 'Messages', hint: 'New messages from owners and roommates' },
  { key: 'matches', icon: 'sparkles-outline', label: 'New matches', hint: 'Rooms and roommates that fit you' },
  { key: 'bookings', icon: 'key-outline', label: 'Booking updates', hint: 'When an owner replies to your request' },
  { key: 'maintenance', icon: 'construct-outline', label: 'Maintenance updates', hint: 'When your homeowner updates a request' },
  { key: 'offers', icon: 'megaphone-outline', label: 'Tips & offers', hint: 'Occasional news from RoommateIQ' },
];

const SEEKER_PRIVACY = [
  { key: 'showInSearch', icon: 'search-outline', label: 'Show my profile in roommate search', hint: 'Off: only people you message can see it' },
  { key: 'showPhone', icon: 'call-outline', label: 'Show my phone number to housemates', hint: 'Off: they contact you in Messages' },
  { key: 'shareUsage', icon: 'analytics-outline', label: 'Share usage data', hint: 'Anonymous, helps us improve the app' },
];

// Every change saves straight away (the switch shows the new state), so there's no Save button.
export default function SettingsScreen({ navigation }) {
  const { settings, updateSetting, isOwner } = useAccount();
  const NOTIFICATIONS = isOwner ? OWNER_NOTIFICATIONS : SEEKER_NOTIFICATIONS;
  const PRIVACY = isOwner ? OWNER_PRIVACY : SEEKER_PRIVACY;
  const [confirmDelete, setConfirmDelete] = useState(false);

  const onDelete = () => {
    setConfirmDelete(false);
    logout();
    resetTo('Welcome');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Settings" subtitle="Changes are saved automatically" onBack={() => navigation.goBack()} />

        <MenuSection title="Notifications" style={styles.first}>
          {NOTIFICATIONS.map((n, i) => (
            <MenuRow
              key={n.key}
              icon={n.icon}
              label={n.label}
              hint={n.hint}
              last={i === NOTIFICATIONS.length - 1}
              toggle={{
                value: settings.notifications[n.key],
                onChange: (v) => updateSetting('notifications', n.key, v),
              }}
            />
          ))}
        </MenuSection>

        <MenuSection title="Privacy">
          {PRIVACY.map((p, i) => (
            <MenuRow
              key={p.key}
              icon={p.icon}
              label={p.label}
              hint={p.hint}
              last={i === PRIVACY.length - 1}
              toggle={{
                value: settings.privacy[p.key],
                onChange: (v) => updateSetting('privacy', p.key, v),
              }}
            />
          ))}
        </MenuSection>

        <MenuSection title="Preferences">
          <MenuRow
            icon="language-outline"
            label="Language"
            value={settings.language}
            onPress={() => goTo(navigation, 'Language')}
            last
          />
        </MenuSection>

        <MenuSection title="Security">
          <MenuRow
            icon="key-outline"
            label="Change password"
            hint="Use at least 8 characters"
            onPress={() => goTo(navigation, 'ChangePassword')}
            last
          />
        </MenuSection>

        <MenuSection title="Account">
          <MenuRow
            icon="trash-outline"
            label="Delete account"
            hint={isOwner ? 'Removes your profile and listings' : 'Removes your profile and chats'}
            danger
            onPress={() => setConfirmDelete(true)}
            last
          />
        </MenuSection>

        <Text style={styles.note}>
          We only send the notifications you turn on. Tips & offers and data sharing stay off unless you choose them.
        </Text>
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete your account?"
        message={isOwner ? "Your profile, listings and messages will be permanently removed. This can't be undone." : "Your profile, saved rooms and messages will be permanently removed. This can't be undone."}
        confirmLabel="Delete"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  first: { marginTop: 0 },
  note: { fontSize: 13, lineHeight: 19, color: COLORS.charcoal, opacity: 0.65, marginTop: 20 },
});
