import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { getSeekerProfile } from '../../services/seekerProfile';
import PeekRating from '../homeowner/components/PeekRating';
import PersonPhoto from '../../components/PersonPhoto';
import { useExpandTarget } from '../../components/ExpandTransition';
import { PERSON_REVIEWS, personById, withScores } from './data/mock';
import ReviewList from './components/ReviewList';
import { useRoommateStore } from './RoommateStore';
import { BackBar, Heart, MatchBreakdown, MatchChip, initialsOf } from './components/Cards';

const RATING_WORDS = ['Poor', 'Fair', 'Good', 'Great', 'Superb'];

// A possible roommate's public profile: who they are, their lifestyle answers
// next to yours, a message button, and your own rating of them.
// Only what they chose to share is shown (privacy).
export default function PersonProfileScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const base = personById(route.params?.personId);
  const { personRatings, ratePerson } = useRoommateStore();
  // the card's photo shrinks into this round picture (and grows back on leave)
  const target = useExpandTarget(base ? `person:${base.id}` : null, 46);

  if (!base) {
    return (
      <SafeAreaView style={styles.safe}>
        <BackBar onBack={() => navigation.goBack()} />
        <Text style={styles.empty}>Profile not found.</Text>
      </SafeAreaView>
    );
  }
  const person = withScores([base], mine)[0];
  const first = person.name.split(' ')[0];
  const rating = personRatings[person.id] ?? 0;

  return (
    <SafeAreaView style={styles.safe}>
      <BackBar onBack={() => navigation.goBack()} right={<Heart id={person.id} label={person.name} />} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View ref={target.ref} onLayout={target.onLayout} collapsable={false} style={[styles.avatar, target.style]}>
            <Text style={styles.initials}>{initialsOf(person.name)}</Text>
            <PersonPhoto name={person.name} />
          </View>
          <Text style={styles.name} accessibilityRole="header">{person.name}, {person.age}</Text>
          <Text style={styles.sub}>{person.gender} · {person.org} · {person.area}</Text>
          {person.score != null && <MatchChip score={person.score} />}
        </View>

        <Pressable
          onPress={() => navigation.navigate('SeekerChat', { target: { kind: 'person', personId: person.id } })}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Ionicons name="chatbubble-outline" size={20} color={COLORS.white} />
          <Text style={styles.primaryText}>Message {first}</Text>
        </Pressable>

        <View style={styles.facts}>
          <Fact icon="calendar-outline" label="Wants to move" value={person.moveIn} />
          <Fact icon="language-outline" label="Speaks" value={person.languages.join(', ')} />
        </View>

        <Section title="About">
          <Text style={styles.body}>{person.bio}</Text>
        </Section>

        <Section title="Lifestyle">
          <MatchBreakdown theirs={person.answers} mine={mine} />
        </Section>

        <Section title={`Reviews of ${first}`}>
          <ReviewList reviews={PERSON_REVIEWS[person.id]} subject={first} />
        </Section>

        <Section title={`Rate ${first}`}>
          <View style={styles.rateCard}>
            <PeekRating
              value={rating}
              onChange={(v) => ratePerson(person.id, v)}
              labels={RATING_WORDS}
              ariaLabel={`Your rating of ${first} as a roommate`}
            />
            <Text style={styles.note} accessibilityLiveRegion="polite">
              {rating
                ? `You rated ${first} ${rating} of 5 · ${RATING_WORDS[rating - 1]}. Tap the same star to clear it.`
                : `After chatting or meeting, how good a roommate would ${first} be? Slide across the stars, let go to save.`}
            </Text>
          </View>
        </Section>

        <View style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.muted} />
          <Text style={styles.privacyText}>Only what {first} chose to make public is shown.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

function Fact({ icon, label, value }) {
  return (
    <View style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={18} color={COLORS.deepBurgundy} />
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  pressed: { opacity: 0.75 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 40 },
  identity: { alignItems: 'center', marginTop: 4 },
  avatar: { width: 92, height: 92, borderRadius: 46, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 32, fontWeight: '700', color: COLORS.deepBurgundy },
  name: { fontSize: 24, fontWeight: '700', color: COLORS.charcoal, marginTop: 12 },
  sub: { fontSize: 14, color: COLORS.muted, marginTop: 4, textAlign: 'center' },
  primary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 14, backgroundColor: COLORS.deepBurgundy, marginTop: 20 },
  primaryText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  facts: { flexDirection: 'row', gap: 10, marginTop: 16 },
  fact: { flex: 1, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white, gap: 2 },
  factLabel: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  factValue: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal, marginBottom: 10 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
  rateCard: { paddingHorizontal: 12, paddingBottom: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  note: { fontSize: 13, lineHeight: 19, color: COLORS.muted, marginTop: 4, paddingHorizontal: 4 },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 24 },
  privacyText: { fontSize: 13, color: COLORS.muted },
});
