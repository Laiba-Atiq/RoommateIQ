import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import TextLink from '../components/TextLink';
import { logout } from '../services/auth';
import { getSeekerProfile } from '../services/seekerProfile';
import { resetTo } from '../navigation/navigationRef';

// Shown after Log in and after Sign up: "What brings you here?"
//   Find a room -> SeekerSetup the first time (category, verification, quiz), then RoommateApp
//   List a room -> HomeownerApp (homeowner side)
//
// HCI notes
//  - One clear question, two large cards (Fitts' law, 7±2, minimalist design).
//  - Each card: icon + title + one line saying what you'll do there
//    (recognition, match with the real world).
//  - Reassurance that the choice can be changed later (user control, low stress).
//  - Every card is one big button with a spoken label (accessibility).

const ROLES = [
  {
    key: 'roommate',
    route: 'RoommateApp',
    icon: 'bed-outline',
    title: 'Find a room',
    text: 'Browse rooms and get matched with compatible roommates.',
  },
  {
    key: 'homeowner',
    route: 'HomeownerApp',
    icon: 'home-city-outline',
    title: 'List a room',
    text: 'Post your spare room and find a reliable tenant.',
  },
];

export default function RoleChoiceScreen({ navigation, route }) {
  const name = route.params?.name;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {name ? `Welcome, ${name}` : 'Welcome'}
        </Text>
        <Text style={styles.subtitle}>What brings you here?</Text>

        <View style={styles.cards}>
          {ROLES.map((r) => (
            <Pressable
              key={r.key}
              onPress={() => {
                // The seeker setup (category, verification, quiz) runs only right after
                // Create account, never after Log in. Hosts have no setup or quiz at all:
                // property papers are added with each property.
                if (r.key === 'roommate' && route.params?.isNew && !getSeekerProfile()) navigation.navigate('SeekerSetup');
                else resetTo(r.route);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${r.title}. ${r.text}`}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.iconTile}>
                <MaterialCommunityIcons name={r.icon} size={34} color={COLORS.deepBurgundy} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{r.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={COLORS.muted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Not you?</Text>
          <TextLink
            title="Log out"
            onPress={() => {
              logout();
              resetTo('Welcome');
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.deepBurgundy },
  subtitle: { marginTop: 6, fontSize: 17, color: COLORS.muted },
  cards: { gap: 14, marginTop: 28, marginBottom: 20 },
  card: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.white,
  },
  cardPressed: { borderColor: COLORS.deepBurgundy, transform: [{ scale: 0.98 }] },
  iconTile: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.ashGrey,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  cardBody: { marginTop: 4, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  footer: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  footerText: { fontSize: 15, color: COLORS.charcoal },
});
