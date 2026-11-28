import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';

// Plain-language summaries of the Terms of service and Privacy policy.
const PAGES = {
  terms: {
    title: 'Terms of service',
    updated: 'Last updated November 2026',
    sections: [
      { h: 'Listing rooms', p: 'Only list rooms you own or are allowed to rent out. Keep rent, photos and details accurate and up to date.' },
      { h: 'Treating people fairly', p: 'Do not refuse tenants because of religion, ethnicity, disability or similar reasons. Be respectful in messages.' },
      { h: 'Payments', p: 'Rent agreements are between you and your tenant. RoommateIQ shows payments to help you keep track.' },
      { h: 'Your account', p: 'Keep your password private. You can delete your account at any time from Settings.' },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated November 2026',
    sections: [
      { h: 'What we collect', p: 'Your name, email, phone, listings, messages and reviews, so the app can work.' },
      { h: 'What tenants can see', p: 'Your name, city, about, listings and reviews. Your phone number stays hidden unless you choose to show it.' },
      { h: 'What we never do', p: 'We do not sell your data. Usage data is only shared if you turn it on in Settings.' },
      { h: 'Your choices', p: 'Change notifications and privacy in Settings, edit your profile, or delete your account at any time.' },
    ],
  },
};

export default function InfoScreen({ navigation, route }) {
  const page = PAGES[route.params?.page] ?? PAGES.terms;
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={page.title} subtitle={page.updated} onBack={() => navigation.goBack()} />
        {page.sections.map((s) => (
          <View key={s.h} style={styles.section}>
            <Text style={styles.h}>{s.h}</Text>
            <Text style={styles.p}>{s.p}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  section: { marginBottom: 20 },
  h: { fontSize: 17, fontWeight: '700', color: COLORS.charcoal, marginBottom: 6 },
  p: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
});
