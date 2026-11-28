import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ComingSoon from '../../components/ComingSoon';
import { getCurrentUser, logout } from '../../services/auth';
import { resetTo } from '../../navigation/navigationRef';
import HomeownerHeader from './components/HomeownerHeader';
import { Avatar } from './components/HomeParts';

// Temporary pages for the homeowner tabs that aren't designed yet.
function Placeholder({ title, icon }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader title={title} />
      <ComingSoon icon={icon} title={title} />
    </SafeAreaView>
  );
}

export const HomeownerRoomsScreen = () => <Placeholder title="Rooms" icon="bed-outline" />;
export const HomeownerMaintenanceScreen = () => (
  <Placeholder title="Maintenance" icon="construct-outline" />
);
export const HomeownerMessagesScreen = () => (
  <Placeholder title="Messages" icon="chatbubbles-outline" />
);

export function HomeownerAccountScreen() {
  const user = getCurrentUser() ?? { name: 'Homeowner', email: '' };
  const onLogout = () => {
    logout();
    resetTo('Welcome');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader title="Account" />
      <View style={styles.content}>
        <View style={styles.profile}>
          <Avatar name={user.name} size={56} />
          <View>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Text style={styles.role}>Homeowner</Text>
          </View>
        </View>

        <Text style={styles.soon}>Profile settings are coming soon.</Text>

        <Pressable
          onPress={onLogout}
          style={({ pressed }) => [styles.logout, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.vermilion} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
  },
  content: {
    padding: 20,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  email: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.7,
    marginTop: 2,
  },
  role: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: COLORS.softCyan,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  soon: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.7,
    marginVertical: 20,
  },
  logout: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.vermilion,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.vermilion,
  },
});
