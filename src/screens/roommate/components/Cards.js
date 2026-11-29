import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import useReduceMotion from '../../../hooks/useReduceMotion';
import COLORS from '../../../constants/colors';
import { useFavorites } from '../../../services/favorites';
import { QUIZ } from '../../../constants/quiz';
import PersonPhoto from '../../../components/PersonPhoto';
import { Rating } from '../../homeowner/components/HomeParts';
import LoadingPhoto from '../../../components/LoadingPhoto';
import haptic from '../../../a11y/haptics';
import { cardPhotoFor } from '../../../constants/peoplePhotos';
import { useExpand } from '../../../components/ExpandTransition';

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
      <Ionicons name="heart-circle-outline" size={16} color={COLORS.charcoal} />
      <Text style={styles.chipText}>{score}% match</Text>
    </View>
  );
}

// Any status as the same cyan chip: icon + words (never colour alone).
export function InfoChip({ icon, text }) {
  return (
    <View style={styles.chip} accessible accessibilityLabel={text}>
      <Ionicons name={icon} size={16} color={COLORS.charcoal} />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

// Verified = success: green text + check icon on a light green fill (never colour alone)
export function VerifiedChip() {
  return (
    <View style={[styles.chip, styles.verifiedChip]} accessible accessibilityLabel="Verified">
      <Ionicons name="shield-checkmark" size={16} color={COLORS.success} />
      <Text style={[styles.chipText, styles.verifiedText]}>Verified</Text>
    </View>
  );
}

// Same chips, same order, on every card: match first, then Verified.
export function ChipRow({ score, verified }) {
  if (score == null && !verified) return null;
  return (
    <View style={styles.chipRow}>
      {score != null && <MatchChip score={score} />}
      {verified && <VerifiedChip />}
    </View>
  );
}

// Heart button: pops and gives a light tap when saved (feedback), spoken state for screen readers.
export function HeartButton({ id, label, style, size = 24 }) {
  const { has, toggle } = useFavorites();
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const on = has(id);
  const press = () => {
    if (!on) {
      haptic.success(); // saved
      if (!reduce) {
        scale.setValue(0.7);
        Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: true }).start();
      }
    }
    toggle(id);
  };
  return (
    <Pressable
      onPress={press}
      accessibilityRole="button"
      accessibilityLabel={`${on ? 'Remove' : 'Save'} ${label}`}
      accessibilityState={{ selected: on }}
      style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons name={on ? 'heart' : 'heart-outline'} size={size} color={COLORS.deepBurgundy} />
      </Animated.View>
    </Pressable>
  );
}

function Heart({ id, label }) {
  return <HeartButton id={id} label={label} style={styles.heart} />;
}

// Big photo room card (Home, Search, Saved): photo with Verified badge and heart,
// then title, distance + tag and the price. Tap opens the room's page.
// The photo shows the logo placeholder while it loads, like the other photos.
// The heart sits outside the card's button (no button inside a button).
export function FeaturedCard({ room, onPress, hideHeart, badge, corner }) {
  const expand = useExpand();
  const photoRef = useRef(null);
  // the photo grows into the room page (see ExpandTransition)
  const press = onPress && (() => expand.open(photoRef.current, { key: `room:${room.id}`, source: room.photo, radius: 22 }, onPress));
  return (
    <View style={styles.feat}>
      <Pressable
        onPress={press}
        disabled={!onPress}
        style={({ pressed }) => pressed && styles.pressed}
        accessibilityRole="button"
        accessibilityLabel={`${room.title}, ${room.area}, PKR ${room.rent.toLocaleString()} per month${room.verified ? ', verified' : ''}. Open room`}
      >
        <View ref={photoRef} collapsable={false} style={styles.featPhoto}>
          {room.photo ? (
            <LoadingPhoto source={room.photo} photoKey={room.title} decorative />
          ) : (
            <MaterialCommunityIcons name="bed-outline" size={48} color={COLORS.deepBurgundy} />
          )}
          {badge ? (
            <View style={styles.verified}>{badge}</View>
          ) : (
            room.verified && (
              <View style={styles.verified}>
                <VerifiedChip />
              </View>
            )
          )}
        </View>
        <View style={styles.featBody}>
          <View style={styles.titleRow}>
            <Text style={[styles.featTitle, styles.flex1]} numberOfLines={1}>{room.title}</Text>
            {room.reviewCount > 0 && <Rating value={room.rating} count={room.reviewCount} />}
          </View>
          <View style={styles.featRow}>
            <View style={styles.featMeta}>
              <Ionicons name="location" size={14} color={COLORS.deepBurgundy} />
              <Text style={styles.sub} numberOfLines={1}>
                {room.distance != null ? `${room.distance} km · ` : ''}
                {room.tag ?? room.area}
              </Text>
            </View>
            <View style={styles.price}>
              <Text style={styles.priceText}>PKR {room.rent.toLocaleString()}/mo</Text>
            </View>
          </View>
        </View>
      </Pressable>
      {corner ? <View style={styles.featCorner}>{corner}</View> : !hideHeart && <HeartButton id={room.id} label={room.title} style={styles.featHeart} />}
    </View>
  );
}

// Person card, same size as the room cards: info on the left, the photo on the
// right fading into the white card (no hard edge), heart on the photo.
export function FeaturedPersonCard({ person, onPress }) {
  const photo = cardPhotoFor(person.name);
  const expand = useExpand();
  const photoRef = useRef(null);
  // the photo grows into the round profile picture (see ExpandTransition)
  const press = onPress && (() => expand.open(photoRef.current, { key: `person:${person.id}`, source: photo, radius: 0 }, onPress));
  return (
    <View style={[styles.feat, styles.pCard]}>
      <Pressable
        onPress={press}
        disabled={!onPress}
        style={({ pressed }) => [styles.pTap, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${person.name}, ${person.age}, ${person.org}${person.score != null ? `, ${person.score}% match` : ''}${person.verified ? ', verified' : ''}. Open profile`}
      >
        <View style={styles.pPhoto} pointerEvents="none">
          {photo ? (
            <View ref={photoRef} collapsable={false} style={styles.pImg}>
              <LoadingPhoto source={photo} photoKey={person.name} decorative />
            </View>
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.noPhoto]}>
              <Text style={styles.bigInitials}>{initialsOf(person.name)}</Text>
            </View>
          )}
          <LinearGradient colors={[COLORS.white, 'rgba(255,255,255,0)']} locations={[0.04, 0.3]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['rgba(255,255,255,0)', COLORS.white]} style={styles.pFadeBottom} />
        </View>
        <View style={styles.pInfo}>
          <View>
            {person.verified && <VerifiedChip />}
            <Text style={styles.pName} numberOfLines={2}>{person.name}</Text>
            <Text style={styles.pAge}>{person.age} years old</Text>
            {person.reviewCount > 0 && <View style={styles.pRating}><Rating value={person.rating} count={person.reviewCount} /></View>}
          </View>
          <View>
            <View style={styles.featMeta}>
              <Ionicons name="school-outline" size={15} color={COLORS.deepBurgundy} />
              <Text style={styles.sub} numberOfLines={1}>{person.org}</Text>
            </View>
            <View style={[styles.featMeta, styles.metaGap]}>
              <Ionicons name="location" size={15} color={COLORS.deepBurgundy} />
              <Text style={styles.sub} numberOfLines={1}>{person.area}</Text>
            </View>
            {person.score != null && <MatchChip score={person.score} />}
          </View>
        </View>
      </Pressable>
      <HeartButton id={person.id} label={person.name} style={styles.featHeart} />
    </View>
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
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 12, backgroundColor: COLORS.softCyan },
  chipText: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  verifiedChip: { backgroundColor: COLORS.successTint },
  verifiedText: { color: COLORS.success },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  tile: { width: 56, height: 56, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  avatar: { borderRadius: 28, overflow: 'hidden' },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  body: { flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  // big cards (Laiba's design)
  feat: { borderRadius: 22, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, overflow: 'hidden', shadowColor: COLORS.charcoal, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } }, // no Android elevation: it draws a grey box while the card fades in
  featPhoto: { height: 190, backgroundColor: COLORS.ashGrey, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  verified: { position: 'absolute', top: 6, left: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex1: { flex: 1 },
  pRating: { marginTop: 6 },
  featCorner: { position: 'absolute', top: 8, right: 8 },
  featHeart: { position: 'absolute', top: 8, right: 8, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' },
  featBody: { padding: 14 },
  featRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8 },
  featTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  featMeta: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaGap: { marginTop: 4 },
  price: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, backgroundColor: COLORS.ashGrey },
  priceText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  pCard: { height: 266 },
  pTap: { flex: 1, flexDirection: 'row' },
  pPhoto: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '66%', backgroundColor: COLORS.white },
  pImg: { position: 'absolute', left: 6, right: 0, top: 0, bottom: 0 },
  pFadeBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 18 },
  pInfo: { flex: 1, maxWidth: '55%', justifyContent: 'space-between', padding: 16 },
  pName: { marginTop: 10, fontSize: 24, lineHeight: 28, fontWeight: '700', color: COLORS.charcoal },
  pAge: { marginTop: 2, fontSize: 15, color: COLORS.muted },
  noPhoto: { alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  bigInitials: { fontSize: 48, fontWeight: '700', color: COLORS.deepBurgundy },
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
