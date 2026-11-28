import { useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import useReduceMotion from '../../../hooks/useReduceMotion';
import COLORS from '../../../constants/colors';
import { useFavorites } from '../../../services/favorites';

// Shared pieces for the seeker screens.
//
// HCI notes
//  - The match score is on every person card as icon + number + word ("82% match"),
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

export function VerifiedChip() {
  return (
    <View style={styles.chip} accessible accessibilityLabel="Verified">
      <Ionicons name="shield-checkmark" size={16} color={COLORS.charcoal} />
      <Text style={styles.chipText}>Verified</Text>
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
      Haptics.selectionAsync?.().catch?.(() => {});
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

export function RoomCard({ room }) {
  return (
    <View style={styles.card}>
      {room.image ? (
        <Image source={room.image} style={styles.thumb} contentFit="cover" accessibilityLabel={`Photo of ${room.title}`} />
      ) : (
        <View style={styles.tile}>
          <MaterialCommunityIcons name="bed-outline" size={28} color={COLORS.deepBurgundy} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{room.title}</Text>
        <Text style={styles.sub} numberOfLines={1}>{room.area}</Text>
        <Text style={styles.sub} numberOfLines={1}>
          <Text style={styles.strong}>PKR {room.rent.toLocaleString()}/mo</Text> · {room.type} · {room.distance} km
        </Text>
        <ChipRow verified={room.verified} />
      </View>
      <Heart id={room.id} label={room.title} />
    </View>
  );
}

// Big photo card for the Home page: photo, Verified badge, heart, match, price.
export function FeaturedCard({ room }) {
  const navigation = useNavigation();
  return (
    <Pressable
      onPress={() => navigation.navigate('RoomDetail', { id: room.id })}
      accessibilityRole="button"
      accessibilityLabel={`${room.title}, PKR ${room.rent.toLocaleString()} per month. Open details`}
      style={styles.feat}
    >
      <View style={styles.featPhoto}>
        <Image source={room.image} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={`Photo of ${room.title}`} />
        {room.verified && (
          <View style={styles.verified}>
            <VerifiedChip />
          </View>
        )}
        <HeartButton id={room.id} label={room.title} style={styles.featHeart} />
      </View>
      <View style={styles.featBody}>
        <Text style={styles.featTitle} numberOfLines={1}>{room.title}</Text>
        <View style={styles.featRow}>
          <View style={styles.featMeta}>
            <Ionicons name="location" size={14} color={COLORS.deepBurgundy} />
            <Text style={styles.sub} numberOfLines={1}>{room.distance} km · {room.tag}</Text>
          </View>
          <View style={styles.price}>
            <Text style={styles.priceText}>PKR {room.rent.toLocaleString()}/mo</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// Person card, same size as the room cards: info on the left half, the photo on the
// right half fading into the white card (no hard edge), heart on the photo.
export function FeaturedPersonCard({ person }) {
  const navigation = useNavigation();
  const initials = person.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <Pressable
      onPress={() => navigation.navigate('PersonDetail', { id: person.id })}
      accessibilityRole="button"
      accessibilityLabel={`${person.name}, ${person.age}, ${person.org}. Open profile`}
      style={[styles.feat, styles.pCard]}
    >
      <View style={styles.pPhoto} pointerEvents="none">
        {person.photo ? (
          <Image
            source={person.photo}
            style={styles.pImg}
            contentFit="cover"
            contentPosition={{ top: 0, left: '40%' }}
            accessibilityLabel={`Photo of ${person.name}`}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.noPhoto]}>
            <Text style={styles.bigInitials}>{initials}</Text>
          </View>
        )}
        <LinearGradient
          colors={[COLORS.white, 'rgba(255,255,255,0)']}
          locations={[0.04, 0.3]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(255,255,255,0)', COLORS.white]}
          style={styles.pFadeBottom}
        />
      </View>
      <View style={styles.pInfo}>
        <View>
          {person.verified && <VerifiedChip />}
          <Text style={styles.pName} numberOfLines={2}>{person.name}</Text>
          <Text style={styles.pAge}>{person.age} years old</Text>
        </View>
        <View>
          <View style={styles.featMeta}>
            <Ionicons name="school-outline" size={15} color={COLORS.deepBurgundy} />
            <Text style={styles.sub} numberOfLines={1}>{person.org}</Text>
          </View>
          <View style={[styles.featMeta, { marginTop: 4 }]}>
            <Ionicons name="location" size={15} color={COLORS.deepBurgundy} />
            <Text style={styles.sub} numberOfLines={1}>{person.area}</Text>
          </View>
          {person.score != null && <MatchChip score={person.score} />}
        </View>
      </View>
      <HeartButton id={person.id} label={person.name} style={styles.featHeart} />
    </Pressable>
  );
}

export function PersonRow({ person }) {
  const initials = person.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={styles.card}>
      {person.photo ? (
        <Image
          source={person.photo}
          style={styles.photo}
          contentFit="cover"
          contentPosition={{ top: 0, left: '50%' }}
          accessibilityLabel={`Photo of ${person.name}`}
        />
      ) : (
        <View style={[styles.tile, styles.avatar]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{person.name}, {person.age}</Text>
        <Text style={styles.sub} numberOfLines={1}>{person.org} · {person.area}</Text>
        <ChipRow score={person.score} verified={person.verified} />
      </View>
      <Heart id={person.id} label={person.name} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: COLORS.charcoal },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 12, backgroundColor: COLORS.softCyan },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chipText: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  thumb: { width: 72, height: 72, borderRadius: 16, backgroundColor: COLORS.ashGrey },
  tile: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  avatar: { borderRadius: 28 },
  photo: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  strong: { fontWeight: '700', color: COLORS.charcoal },
  feat: { borderRadius: 22, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, overflow: 'hidden', shadowColor: COLORS.charcoal, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  featPhoto: { height: 190, backgroundColor: COLORS.ashGrey },
  verified: { position: 'absolute', top: 12, left: 12 },
  featHeart: { position: 'absolute', top: 8, right: 8, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' },
  featMatch: { position: 'absolute', left: 10, bottom: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.92)' },
  featBody: { padding: 14 },
  featRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8 },
  featTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  featMeta: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  price: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, backgroundColor: COLORS.ashGrey },
  priceText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  pCard: { height: 266, flexDirection: 'row' },
  pPhoto: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '66%', backgroundColor: COLORS.white },
  pImg: { position: 'absolute', left: 6, right: 0, top: 0, bottom: 0 },
  pFadeBottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 18 },
  pInfo: { flex: 1, maxWidth: '55%', justifyContent: 'space-between', padding: 16 },
  pName: { marginTop: 10, fontSize: 24, lineHeight: 28, fontWeight: '700', color: COLORS.charcoal },
  pAge: { marginTop: 2, fontSize: 15, color: COLORS.muted },
  noPhoto: { alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  portraitWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  portrait: { width: 132, height: 132, borderRadius: 66, borderWidth: 4, borderColor: COLORS.white, backgroundColor: COLORS.white },
  bigInitials: { fontSize: 48, fontWeight: '700', color: COLORS.deepBurgundy },
  heart: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
