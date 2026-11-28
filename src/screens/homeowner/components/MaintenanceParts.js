import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { CATEGORY_ICONS, guestById } from '../data/mockData';
import { PriorityPill, cardStyle } from './HomeParts';

// Status label. Rule: priority pills are FILLED, status labels are OUTLINED,
// so the two never get confused. Each status also has its own icon and word.
const STATUS = {
  Open: { icon: 'ellipse-outline', border: COLORS.deepBurgundy, fg: COLORS.deepBurgundy },
  'In progress': { icon: 'time-outline', border: COLORS.charcoal, fg: COLORS.charcoal },
  Resolved: { icon: 'checkmark-done', border: COLORS.ashGrey, fg: 'rgba(41, 41, 41, 0.7)' },
};

export function RequestStatus({ status }) {
  const s = STATUS[status] ?? STATUS.Open;
  return (
    <View
      style={[styles.status, { borderColor: s.border }]}
      accessibilityLabel={`Status: ${status}`}
    >
      <Ionicons name={s.icon} size={12} color={s.fg} />
      <Text style={[styles.statusText, { color: s.fg }]}>{status}</Text>
    </View>
  );
}

export function CategoryIcon({ category, high, size = 40 }) {
  return (
    <View style={[styles.iconBox, { width: size, height: size }, high && styles.iconBoxHigh]}>
      <Ionicons
        name={CATEGORY_ICONS[category] ?? 'construct-outline'}
        size={size / 2}
        color={high ? COLORS.vermilion : COLORS.deepBurgundy}
      />
    </View>
  );
}

// One request in the Maintenance list
export function RequestCard({ request, roomName, onPress }) {
  const guest = guestById(request.guestId);
  const resolved = request.status === 'Resolved';
  const high = request.priority === 'High' && !resolved;
  const reported = request.history.Open;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, high && styles.cardHigh, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${request.title}, ${request.priority} priority, ${request.status}. ${roomName}, reported by ${guest?.name}`}
    >
      <View style={styles.top}>
        <CategoryIcon category={request.category} high={high} />
        <View style={styles.flex}>
          <Text style={[styles.title, resolved && styles.faded]} numberOfLines={2}>
            {request.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {roomName} · {guest?.name}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
      </View>

      <View style={styles.bottom}>
        <View style={styles.badges}>
          <PriorityPill priority={request.priority} style={styles.noMargin} />
          <RequestStatus status={request.status} />
        </View>
        <Text style={styles.when}>{resolved ? `Resolved ${request.history.Resolved}` : reported}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faded: { opacity: 0.7 },
  noMargin: { marginLeft: 0 },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: COLORS.offWhite,
  },
  statusText: { fontSize: 12, fontWeight: '700' },

  iconBox: {
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconBoxHigh: { backgroundColor: 'rgba(228, 71, 40, 0.12)' },

  card: { ...cardStyle, padding: 14 },
  cardHigh: { borderColor: 'rgba(228, 71, 40, 0.45)' },
  top: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  chevron: { marginLeft: 8, opacity: 0.5 },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, flexWrap: 'wrap' },
  when: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6 },
});
