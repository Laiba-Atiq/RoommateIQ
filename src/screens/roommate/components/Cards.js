import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import { useFavorites } from '../../../services/favorites';
import { QUIZ } from '../../../constants/quiz';
import PersonPhoto from '../../../components/PersonPhoto';
import LoadingPhoto from '../../../components/LoadingPhoto';

// Shared pieces for the seeker screens.
//
// HCI notes
//  - The match score is on every card as icon + number + word ("82% match"),
//    never colour alone (universal design).
//  - The heart is a 44 pt button with a spoken state, and the filled heart plus
//    "Saved" label (for screen readers) show it's on (feedback, affordance).

export function TabHeader({ title, right }) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle} accessibilityRole="header">
        {title}
      </Text>
      {right}
    </View>
  );
}

export function MatchChip({ score }) {
  return (
    <View style={styles.chip} accessible accessibilityLabel={`${score} percent match`}>
      <Ionicons name="heart-circle-outline" size={16} color={COLORS.deepBurgundy} />
      <Text style={styles.chipText}>{score}% match</Text>
    </View>
  );
}

function Heart({ id, label }) {
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <Pressable
      onPress={() => toggle(id)}
      accessibilityRole="button"
      accessibilityLabel={`${on ? 'Remove' : 'Save'} ${label}`}
      accessibilityState={{ selected: on }}
      style={styles.heart}
    >
      <Ionicons name={on ? 'heart' : 'heart-outline'} size={24} color={COLORS.deepBurgundy} />
    </Pressable>
  );
}

// Tapping a card opens that room's own page (or person's profile).
export function RoomCard({ room, onPress }) {
  return (
    <View style={styles.card}>
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.cardTap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${room.title}, ${room.area}, ${room.rent.toLocaleString()} PKR a month${room.score != null ? `, ${room.score}% match` : ''}. Open room`}
    >
      <View style={styles.tile}>
        {room.photo ? (
          <LoadingPhoto source={room.photo} photoKey={room.title} accessibilityLabel={`Photo of ${room.title}`} />
        ) : (
          <MaterialCommunityIcons name="bed-outline" size={28} color={COLORS.deepBurgundy} />
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{room.title}</Text>
        <Text style={styles.sub} numberOfLines={1}>{room.area}</Text>
        <Text style={styles.sub}>
          <Text style={styles.strong}>{room.rent.toLocaleString()} PKR</Text> / month · {room.type}
        </Text>
        {room.score != null && <MatchChip score={room.score} />}
      </View>
    </Pressable>
      {/* outside the card button: no button inside a button */}
      <Heart id={room.id} label={room.title} />
    </View>
  );
}

export function PersonRow({ person, onPress }) {
  const initials = person.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={styles.card}>
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.cardTap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${person.name}, ${person.age}, ${person.org}${person.score != null ? `, ${person.score}% match` : ''}. Open profile`}
    >
      <View style={[styles.tile, styles.avatar]}>
        <Text style={styles.initials}>{initials}</Text>
        <PersonPhoto name={person.name} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{person.name}, {person.age}</Text>
        <Text style={styles.sub} numberOfLines={1}>{person.org} · {person.area}</Text>
        {person.score != null && <MatchChip score={person.score} />}
      </View>
    </Pressable>
      {/* outside the card button: no button inside a button */}
      <Heart id={person.id} label={person.name} />
    </View>
  );
}

export { Heart };

export const initialsOf = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

// Back button row at the top of pages opened from a tab
export function BackBar({ onBack, right }) {
  return (
    <View style={styles.backBar}>
      <Pressable onPress={onBack} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back">
        <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
      </Pressable>
      {right}
    </View>
  );
}

// Booking status: outlined label with a word AND an icon (never colour alone)
const BOOKING = {
  Requested: { icon: 'time-outline', word: 'Waiting for owner', color: COLORS.charcoal },
  Approved: { icon: 'checkmark-circle-outline', word: 'Approved', color: COLORS.deepBurgundy },
  'Moved in': { icon: 'home-outline', word: 'You live here', color: COLORS.deepBurgundy },
};
export function BookingStatus({ status, style }) {
  const b = BOOKING[status];
  if (!b) return null;
  return (
    <View style={[styles.status, { borderColor: b.color }, style]} accessible accessibilityLabel={`Booking: ${b.word}`}>
      <Ionicons name={b.icon} size={14} color={b.color} />
      <Text style={[styles.statusText, { color: b.color }]}>{b.word}</Text>
    </View>
  );
}

// "How you match": their answer next to how close it is to yours, in words + icon.
const CLOSENESS = [
  { word: 'Same as you', icon: 'checkmark-circle', color: COLORS.deepBurgundy },
  { word: 'Close to you', icon: 'ellipse-outline', color: COLORS.charcoal },
  { word: 'Different', icon: 'close-circle-outline', color: COLORS.vermilion },
];
export function MatchBreakdown({ theirs = {}, mine = {}, onTakeQuiz }) {
  const rows = QUIZ.filter((q) => theirs[q.id]);
  const hasMine = Object.keys(mine).length > 0;
  return (
    <View style={styles.breakdown}>
      {rows.map((q, i) => {
        const idx = (v) => q.options.findIndex((o) => o[0] === v);
        const opt = q.options[idx(theirs[q.id])];
        let c = null;
        if (hasMine && mine[q.id]) {
          const gap = Math.abs(idx(theirs[q.id]) - idx(mine[q.id])) / (q.options.length - 1);
          c = CLOSENESS[gap === 0 ? 0 : gap <= 0.5 ? 1 : 2];
        }
        return (
          <View key={q.id} style={[styles.bRow, i < rows.length - 1 && styles.bDivider]} accessible accessibilityLabel={`${q.title} ${opt?.[1]}.${c ? ` ${c.word}.` : ''}`}>
            <MaterialCommunityIcons name={q.icon} size={20} color={COLORS.deepBurgundy} />
            <View style={styles.body}>
              <Text style={styles.bQ} numberOfLines={1}>{q.title}</Text>
              <Text style={styles.bA}>{opt?.[1]}</Text>
            </View>
            {c && (
              <View style={styles.bMatch}>
                <Ionicons name={c.icon} size={16} color={c.color} />
                <Text style={[styles.bMatchText, { color: c.color }]}>{c.word}</Text>
              </View>
            )}
          </View>
        );
      })}
      {!hasMine && onTakeQuiz && (
        <Pressable onPress={onTakeQuiz} style={({ pressed }) => [styles.quiz, pressed && styles.pressed]} accessibilityRole="button">
          <Ionicons name="sparkles-outline" size={16} color={COLORS.deepBurgundy} />
          <Text style={styles.quizText}>Take the 1-minute quiz to see how you match</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: COLORS.charcoal },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 12, backgroundColor: COLORS.ashGrey },
  chipText: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  tile: { width: 56, height: 56, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  avatar: { borderRadius: 28, overflow: 'hidden' },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  strong: { fontWeight: '700', color: COLORS.charcoal },
  heart: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
  cardTap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 4 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  status: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1.5, borderRadius: 12, paddingVertical: 3, paddingHorizontal: 9 },
  statusText: { fontSize: 13, fontWeight: '700' },
  breakdown: { borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white, paddingHorizontal: 14 },
  bRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  bDivider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  bQ: { fontSize: 13, color: COLORS.muted },
  bA: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, marginTop: 1 },
  bMatch: { alignItems: 'center', gap: 2, width: 64 },
  bMatchText: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  quiz: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  quizText: { fontSize: 14, fontWeight: '600', color: COLORS.deepBurgundy, flex: 1 },
});
