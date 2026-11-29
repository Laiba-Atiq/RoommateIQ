import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { Avatar, EmptyState, Rating, SectionHeader, Stars, cardStyle } from './components/HomeParts';
import { guestById, guestRating } from './data/mockData';
import { useHomeownerStore } from './HomeownerStore';
import { useExpandTarget } from '../../components/ExpandTransition';
import PeekRating from './components/PeekRating';

const RATING_WORDS = ['Poor', 'Fair', 'Good', 'Great', 'Superb'];

// A guest's PUBLIC profile: what they chose to share, the reviews hosts
// left about them, and the rooms they've rented. No private contact details.
export default function GuestProfileScreen({ navigation, route }) {
  const guest = guestById(route.params?.guestId);
  // the guest row's avatar grows into this picture (and shrinks back on leave)
  const target = useExpandTarget(guest ? `guest:${guest.id}` : null, 42);
  const { guestRatings, rateGuest } = useHomeownerStore();

  if (!guest) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <ScreenHeader title="Guest" onBack={() => navigation.goBack()} />
          <EmptyState icon="person-outline" title="Profile not found" />
        </View>
      </SafeAreaView>
    );
  }

  const rating = guestRating(guest);
  const first = guest.name.split(' ')[0];
  const mine = guestRatings[guest.id] ?? 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Guest profile" onBack={() => navigation.goBack()} />

        {/* Identity */}
        <View style={styles.identity}>
          <View ref={target.ref} onLayout={target.onLayout} collapsable={false} style={[styles.bigAvatarSlot, target.style]}>
            <Avatar name={guest.name} size={84} style={styles.bigAvatar} />
          </View>
          <Text style={styles.name}>{guest.name}</Text>
          <Text style={styles.occupation}>
            {guest.occupation} · {guest.place}
          </Text>
          <View style={styles.ratingRow}>
            <Rating value={rating} count={guest.reviewsReceived.length} />
            <Text style={styles.ratingNote}>from hosts</Text>
          </View>
        </View>

        {/* Public details */}
        <View style={styles.card}>
          <Detail icon="location-outline" label="City" value={guest.city} />
          <Detail icon="calendar-outline" label="Member since" value={guest.memberSince} />
          <Detail icon="language-outline" label="Languages" value={guest.languages.join(', ')} last />
        </View>

        <View style={styles.verified}>
          {guest.verified.map((v) => (
            <View key={v} style={styles.badge}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={styles.badgeText}>{v} verified</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <SectionHeader title="About" />
          <Text style={styles.about}>{guest.about}</Text>
        </View>

        {/* Your own rating of this guest */}
        <View style={styles.section}>
          <SectionHeader title={`Rate ${first}`} />
          <View style={styles.rateCard}>
            <PeekRating
              value={mine}
              onChange={(v) => rateGuest(guest.id, v)}
              labels={RATING_WORDS}
              size={32}
              ariaLabel={`Your rating of ${first}`}
            />
            <Text style={styles.rateNote} accessibilityLiveRegion="polite">
              {mine
                ? `You rated ${first} ${mine} of 5 · ${RATING_WORDS[mine - 1]}. Tap the same star to clear it.`
                : 'Touch the stars and slide to choose. Let go to save.'}
            </Text>
          </View>
        </View>

        {/* Reviews from hosts */}
        <View style={styles.section}>
          <SectionHeader title={`Reviews (${guest.reviewsReceived.length})`} />
          <View style={styles.list}>
            {guest.reviewsReceived.map((r) => (
              <View key={r.id} style={styles.review}>
                <View style={styles.reviewHead}>
                  <Avatar name={r.host} size={34} />
                  <View style={styles.flex}>
                    <Text style={styles.reviewer}>{r.host}</Text>
                    <Text style={styles.meta}>Host · {r.when}</Text>
                  </View>
                </View>
                <Stars value={r.rating} />
                <Text style={styles.reviewText}>{r.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Rooms rented */}
        <View style={styles.section}>
          <SectionHeader title={`Rooms rented (${guest.roomsRented.length})`} />
          <View style={styles.card}>
            {guest.roomsRented.map((r, i) => (
              <View
                key={r.id}
                style={[styles.rented, i < guest.roomsRented.length - 1 && styles.divider]}
              >
                <View style={styles.rentedIcon}>
                  <Ionicons name="bed-outline" size={20} color={COLORS.deepBurgundy} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.reviewer}>{r.room}</Text>
                  <Text style={styles.meta}>{r.area}</Text>
                  <Text style={styles.meta}>{r.period}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.charcoal} />
          <Text style={styles.privacyText}>
            Only information {guest.name.split(' ')[0]} chose to make public is shown.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ icon, label, value, last }) {
  return (
    <View style={[styles.detail, !last && styles.divider]}>
      <Ionicons name={icon} size={18} color={COLORS.deepBurgundy} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  flex: { flex: 1 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  identity: { alignItems: 'center', marginBottom: 20 },
  bigAvatarSlot: { marginBottom: 12 },
  bigAvatar: { marginRight: 0 },
  name: { fontSize: 22, fontWeight: '700', color: COLORS.charcoal },
  occupation: { fontSize: 14, color: COLORS.charcoal, opacity: 0.75, marginTop: 4, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  ratingNote: { fontSize: 13, color: COLORS.charcoal, opacity: 0.6 },
  rateCard: { ...cardStyle, paddingHorizontal: 12, paddingBottom: 14 },
  rateNote: { fontSize: 13, lineHeight: 19, color: COLORS.muted, marginTop: 4, paddingHorizontal: 4 },
  card: { ...cardStyle, overflow: 'hidden' },
  detail: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, gap: 10 },
  detailLabel: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7, width: 105 },
  detailValue: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  verified: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.successTint,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.success },
  section: { marginTop: 26 },
  about: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
  list: { gap: 12 },
  review: { ...cardStyle, padding: 14 },
  reviewHead: { flexDirection: 'row', alignItems: 'center' },
  reviewer: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  reviewText: { fontSize: 14, lineHeight: 20, color: COLORS.charcoal, marginTop: 8 },
  rented: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  rentedIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  privacy: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 24, opacity: 0.7 },
  privacyText: { fontSize: 13, color: COLORS.charcoal, flex: 1 },
});
