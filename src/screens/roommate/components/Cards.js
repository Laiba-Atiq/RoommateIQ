import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import { useFavorites } from '../../../services/favorites';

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

export function RoomCard({ room }) {
  return (
    <View style={styles.card}>
      <View style={styles.tile}>
        {room.photo ? (
          <Image source={room.photo} style={styles.photo} resizeMode="cover" accessibilityLabel={`Photo of ${room.title}`} />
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
      <Heart id={room.id} label={room.title} />
    </View>
  );
}

export function PersonRow({ person }) {
  const initials = person.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={styles.card}>
      <View style={[styles.tile, styles.avatar]}>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>{person.name}, {person.age}</Text>
        <Text style={styles.sub} numberOfLines={1}>{person.org} · {person.area}</Text>
        {person.score != null && <MatchChip score={person.score} />}
      </View>
      <Heart id={person.id} label={person.name} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: COLORS.charcoal },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 12, backgroundColor: COLORS.ashGrey },
  chipText: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  tile: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  avatar: { borderRadius: 28 },
  photo: { width: '100%', height: '100%', borderRadius: 16 },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  strong: { fontWeight: '700', color: COLORS.charcoal },
  heart: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
