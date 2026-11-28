import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import goTo from './goTo';
import { MenuRow, MenuSection } from './components/AccountParts';
import { cardStyle } from './components/HomeParts';
import { FAQS } from './data/mockData';

const SUPPORT_EMAIL = 'support@roommateiq.app';

// Common questions (tap to expand) and ways to contact support.
export default function HelpScreen({ navigation }) {
  const [open, setOpen] = useState(null);

  const email = (subject) =>
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`).catch(() => {});

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Help centre" subtitle="Tap a question to see the answer" onBack={() => navigation.goBack()} />

        <View style={styles.faqs}>
          {FAQS.map((f, i) => {
            const expanded = open === i;
            return (
              <Pressable
                key={f.q}
                onPress={() => setOpen(expanded ? null : i)}
                style={({ pressed }) => [styles.faq, expanded && styles.faqOpen, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <View style={styles.faqTop}>
                  <Text style={styles.question}>{f.q}</Text>
                  <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.charcoal} style={styles.faint} />
                </View>
                {expanded && <Text style={styles.answer}>{f.a}</Text>}
              </Pressable>
            );
          })}
        </View>

        <MenuSection title="Still need help?">
          <MenuRow icon="mail-outline" label="Email support" hint="We usually reply within a day" onPress={() => email('Help with RoommateIQ')} />
          <MenuRow icon="bug-outline" label="Report a problem" hint="Tell us what went wrong" onPress={() => email('Problem report')} />
          <MenuRow icon="document-text-outline" label="Terms of service" onPress={() => goTo(navigation, 'Info', { page: 'terms' })} last />
        </MenuSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.5 },
  faqs: { gap: 10 },
  faq: { ...cardStyle, padding: 14, minHeight: 52, justifyContent: 'center' },
  faqOpen: { borderColor: COLORS.softCyan, borderWidth: 1.5, backgroundColor: 'rgba(169, 220, 224, 0.15)' },
  faqTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  question: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  answer: { fontSize: 14, lineHeight: 21, color: COLORS.charcoal, marginTop: 10 },
});
