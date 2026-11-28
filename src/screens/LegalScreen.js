import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../constants/colors';
import ScreenHeader from '../components/ScreenHeader';

// Terms of Service / Privacy Policy, opened from the sign-up checkbox.
// Plain-language summary first (ethical design: informed consent, privacy
// respect; universal design: short sentences, plain language).
// PLACEHOLDER TEXT: replace with the team's final wording.
const DOCS = {
  terms: {
    title: 'Terms of Service',
    points: [
      ['Be honest', 'Your profile, quiz answers and listings must be true and up to date.'],
      ['Be respectful', 'No harassment, discrimination or spam towards other users.'],
      ['You stay in control', 'You can edit or delete your account and listings at any time.'],
      ['Agreements are between you', 'RoommateIQ helps you find and live with roommates. Rent and house agreements are between you and them.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    points: [
      ['What we collect', 'Your sign-up details, quiz answers, listings, and the household data you add.'],
      ['Why', 'Only to show match scores and run your shared-living tools.'],
      ['Contact details stay private', 'Your phone and email are never shown until you choose to share them.'],
      ['Household data', 'Expenses, chores and requests are visible only to members of that household.'],
      ['No selling', 'We never sell your data or show it to advertisers.'],
    ],
  },
};

export default function LegalScreen({ navigation, route }) {
  const doc = DOCS[route.params?.doc] ?? DOCS.terms;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={doc.title} subtitle="The short version, in plain words." onBack={() => navigation.goBack()} />
        <View style={styles.list}>
          {doc.points.map(([heading, body]) => (
            <View key={heading} style={styles.item}>
              <Text style={styles.heading}>{heading}</Text>
              <Text style={styles.body}>{body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
  },
  content: {
    padding: 24,
  },
  list: {
    gap: 14,
  },
  item: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  body: {
    marginTop: 4,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
  },
});
