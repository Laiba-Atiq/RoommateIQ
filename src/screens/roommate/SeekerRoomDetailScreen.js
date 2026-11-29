import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { getSeekerProfile } from '../../services/seekerProfile';
import FuseButton from '../homeowner/components/FuseButton';
import PersonPhoto from '../../components/PersonPhoto';
import LoadingPhoto from '../../components/LoadingPhoto';
import { useExpandTarget } from '../../components/ExpandTransition';
import { ROOM_REVIEWS, roomById, withScores } from './data/mock';
import ReviewList from './components/ReviewList';
import { useRoommateStore } from './RoommateStore';
import { BackBar, BookingStatus, Heart, MatchBreakdown, MatchChip, initialsOf } from './components/Cards';

// One room, in full: photos, price, what's included, the rules, how it fits
// your quiz answers, who owns it, and booking.
//
// Booking uses Fuse buttons: your request goes out at once, and the button
// turns into Undo for 4 seconds (easy reversal, no "Are you sure?" pop-up).
// The status label always says where the booking stands, in words + icon.
export default function SeekerRoomDetailScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const base = roomById(route.params?.roomId);
  const { bookingFor, requestBooking, setBooking, moveIn, homeRoomId } = useRoommateStore();
  // While a Fuse button's Undo is on offer: the booking as it was before you pressed.
  const [pending, setPending] = useState(null); // { key, before }
  // the card's photo grows into this photo spot (and shrinks back on leave)
  const target = useExpandTarget(base ? `room:${base.id}` : null, 20);

  if (!base) {
    return (
      <SafeAreaView style={styles.safe}>
        <BackBar onBack={() => navigation.goBack()} />
        <Text style={styles.empty}>This room is no longer listed.</Text>
      </SafeAreaView>
    );
  }
  const room = withScores([base], mine)[0];
  const booking = bookingFor(room.id);
  // keep the buttons for the step you started from until Undo runs out
  const shownStatus = pending ? pending.before?.status ?? 'none' : booking?.status ?? 'none';
  const otherHome = homeRoomId && homeRoomId !== room.id ? roomById(homeRoomId) : null;
  const ownerFirst = room.owner.split(' ')[0];

  const fuse = (key, props) => (
    <FuseButton
      key={key}
      size="lg"
      onPhaseChange={(p) => p === 'idle' && setPending(null)}
      onUndo={() => pending && setBooking(room.id, pending.before)}
      {...props}
      onCommit={() => {
        setPending({ key, before: booking });
        props.onCommit();
      }}
    />
  );

  return (
    <SafeAreaView style={styles.safe}>
      <BackBar onBack={() => navigation.goBack()} right={<Heart id={room.id} label={room.title} />} />
      <ScrollView contentContainerStyle={styles.content}>
        <View ref={target.ref} onLayout={target.onLayout} collapsable={false} style={[styles.photoBox, target.style]}>
          {room.photo ? (
            <LoadingPhoto source={room.photo} photoKey={room.title} accessibilityLabel={`Photo of ${room.title}`} />
          ) : (
            <MaterialCommunityIcons name="bed-outline" size={56} color={COLORS.deepBurgundy} />
          )}
        </View>

        <Text style={styles.title} accessibilityRole="header">{room.title}</Text>
        <View style={styles.line}>
          <Ionicons name="location-outline" size={16} color={COLORS.muted} />
          <Text style={styles.sub}>{room.area}</Text>
        </View>
        <Text style={styles.price}>
          {room.rent.toLocaleString()} PKR <Text style={styles.per}>/ month</Text>
        </Text>
        <View style={styles.chips}>
          {room.score != null && <MatchChip score={room.score} />}
          {booking && <BookingStatus status={booking.status} style={styles.chipGap} />}
        </View>

        <View style={styles.facts}>
          <Fact icon="bed-outline" label="Type" value={room.type} />
          <Fact icon="people-outline" label="Beds" value={`${room.beds}`} />
          <Fact icon="calendar-outline" label="From" value={room.availableFrom} />
        </View>

        <Section title="About this room">
          <Text style={styles.body}>{room.description}</Text>
        </Section>

        <Section title="What's included">
          <View style={styles.amenities}>
            {room.amenities.map((a) => (
              <View key={a} style={styles.amenity}>
                <Ionicons name="checkmark" size={14} color={COLORS.charcoal} />
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="House rules">
          <Text style={styles.body}>{room.rules}</Text>
        </Section>

        <Section title="How this home fits you">
          <MatchBreakdown theirs={room.answers} mine={mine} />
        </Section>

        <Section title="Reviews">
          <ReviewList reviews={ROOM_REVIEWS[room.id]} subject="this room" />
        </Section>

        <Section title="Owner">
          <View style={styles.owner}>
            <View style={styles.avatar}>
              <Text style={styles.initials}>{initialsOf(room.owner)}</Text>
              <PersonPhoto name={room.owner} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.ownerName}>{room.owner}</Text>
              <View style={styles.line}>
                <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.success} />
                <Text style={styles.sub}>Verified listing</Text>
              </View>
            </View>
            <Pressable
              onPress={() => navigation.navigate('SeekerChat', { target: { kind: 'owner', roomId: room.id } })}
              style={({ pressed }) => [styles.msgBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Message ${room.owner}`}
            >
              <Ionicons name="chatbubble-outline" size={18} color={COLORS.deepBurgundy} />
              <Text style={styles.msgText}>Message</Text>
            </Pressable>
          </View>
        </Section>

        {/* Booking */}
        <Section title="Book this room">
          <View style={styles.steps}>
            {['Request', 'Owner approves', 'Move in'].map((s, i) => {
              const at = { none: -1, Requested: 0, Approved: 1, 'Moved in': 2 }[booking?.status ?? 'none'];
              const done = i <= at;
              return (
                <View key={s} style={styles.step}>
                  <View style={[styles.dot, done && styles.dotOn]}>
                    {done ? <Ionicons name="checkmark" size={13} color={COLORS.white} /> : <Text style={styles.dotNum}>{i + 1}</Text>}
                  </View>
                  <Text style={[styles.stepText, done && styles.stepOn]}>{s}</Text>
                </View>
              );
            })}
          </View>

          {otherHome ? (
            <Text style={styles.note}>You already live at {otherHome.title}. Move out there before booking another room.</Text>
          ) : (
            <View style={styles.actions}>
              {shownStatus === 'none' &&
                fuse('request', {
                  label: 'Request to book',
                  icon: 'calendar-outline',
                  doneLabel: `Request sent to ${ownerFirst}`,
                  onCommit: () => requestBooking(room.id),
                })}
              {shownStatus === 'Requested' && (
                <>
                  <Text style={styles.note}>{ownerFirst} usually answers within a day. We'll let you know in Messages.</Text>
                  {fuse('cancel', {
                    label: 'Cancel request',
                    icon: 'close-outline',
                    doneLabel: 'Request cancelled',
                    background: COLORS.offWhite,
                    borderColor: COLORS.ashGrey,
                    color: COLORS.deepBurgundy,
                    onCommit: () => setBooking(room.id, null),
                  })}
                </>
              )}
              {shownStatus === 'Approved' && (
                <>
                  <Text style={styles.note}>{ownerFirst} approved you. Confirm to move in on {room.availableFrom.replace('Available now', 'any day now')}.</Text>
                  {fuse('movein', {
                    label: 'Confirm move-in',
                    icon: 'key-outline',
                    doneLabel: `You're moving in to ${room.title}`,
                    onCommit: () => moveIn(room.id),
                  })}
                </>
              )}
              {shownStatus === 'Moved in' && (
                <Text style={styles.note}>This is your home. Your room key is on your Account tab and Household is set up for you.</Text>
              )}
            </View>
          )}
        </Section>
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
      <Text style={styles.factValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 40 },
  photoBox: { height: 220, borderRadius: 20, overflow: 'hidden', backgroundColor: COLORS.ashGrey, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.charcoal, marginTop: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  sub: { fontSize: 14, color: COLORS.muted },
  price: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal, marginTop: 10 },
  per: { fontSize: 14, fontWeight: '400', color: COLORS.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  chipGap: { marginTop: 6 },
  facts: { flexDirection: 'row', gap: 10, marginTop: 16 },
  fact: { flex: 1, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white, gap: 2 },
  factLabel: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  factValue: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal, marginBottom: 10 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenity: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: COLORS.softCyan },
  amenityText: { fontSize: 13, fontWeight: '600', color: COLORS.charcoal },
  owner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 17, fontWeight: '700', color: COLORS.deepBurgundy },
  ownerName: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  msgBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  msgText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  steps: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  step: { flex: 1, alignItems: 'center', gap: 6 },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: COLORS.ashGrey, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  dotOn: { backgroundColor: COLORS.deepBurgundy, borderColor: COLORS.deepBurgundy },
  dotNum: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  stepText: { fontSize: 12, color: COLORS.muted, textAlign: 'center' },
  stepOn: { color: COLORS.deepBurgundy, fontWeight: '700' },
  actions: { gap: 10 },
  note: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
});
