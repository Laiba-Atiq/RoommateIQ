import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { formatPKR } from '../data/mockData';

// Small building blocks used on the homeowner Home page.

export function SectionHeader({ title, onSeeAll }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <Pressable onPress={onSeeAll} hitSlop={10}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      )}
    </View>
  );
}

// Star icon + number, so the rating isn't shown by colour alone
export function Rating({ value, count }) {
  return (
    <View style={styles.rating}>
      <Ionicons name="star" size={14} color={COLORS.vermilion} />
      <Text style={styles.ratingText}>{value.toFixed(1)}</Text>
      {count != null && <Text style={styles.ratingCount}>({count})</Text>}
    </View>
  );
}

export function Stars({ value }) {
  return (
    <View style={styles.stars} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= value ? 'star' : 'star-outline'}
          size={14}
          color={i <= value ? COLORS.vermilion : COLORS.ashGrey}
        />
      ))}
    </View>
  );
}

export function Avatar({ name, size = 44 }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
}

export function StatCard({ icon, value, label }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={20} color={COLORS.deepBurgundy} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function AttentionRow({ item, onPress }) {
  const high = item.priority === 'High';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.attention, pressed && styles.pressed]}>
      <View style={[styles.attentionIcon, high && styles.attentionIconHigh]}>
        <Ionicons name={item.icon} size={20} color={high ? COLORS.vermilion : COLORS.deepBurgundy} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.attentionTitle}>{item.title}</Text>
        <Text style={styles.attentionDetail}>{item.detail}</Text>
      </View>
      {item.priority && (
        <Text style={[styles.priority, high && styles.priorityHigh]}>{item.priority}</Text>
      )}
      <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
    </Pressable>
  );
}

export function RoomCard({ room, onPress }) {
  const available = room.status !== 'Occupied';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.roomCard, pressed && styles.pressed]}>
      <View style={styles.roomImage}>
        <Ionicons name="bed-outline" size={34} color={COLORS.deepBurgundy} />
        <View style={[styles.statusChip, available && styles.statusChipFree]}>
          <Text style={styles.statusText}>{room.status}</Text>
        </View>
      </View>
      <View style={styles.roomBody}>
        <Text style={styles.roomName} numberOfLines={1}>
          {room.name}
        </Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={13} color={COLORS.charcoal} />
          <Text style={styles.roomArea} numberOfLines={1}>
            {room.area}
          </Text>
        </View>
        <View style={[styles.row, styles.roomFooter]}>
          <Text style={styles.roomRent}>
            {formatPKR(room.rent)}
            <Text style={styles.perMonth}>/mo</Text>
          </Text>
          <Rating value={room.rating} count={room.reviews} />
        </View>
      </View>
    </Pressable>
  );
}

export function GuestRow({ guest, last }) {
  return (
    <View style={[styles.guest, !last && styles.divider]}>
      <Avatar name={guest.name} />
      <View style={styles.flex}>
        <Text style={styles.guestName}>{guest.name}</Text>
        <Text style={styles.guestMeta}>
          {guest.place} · {guest.note}
        </Text>
      </View>
      <Rating value={guest.rating} />
    </View>
  );
}

export function ReviewCard({ review }) {
  return (
    <View style={styles.review}>
      <View style={styles.row}>
        <Avatar name={review.author} size={36} />
        <View style={[styles.flex, styles.reviewHead]}>
          <Text style={styles.guestName}>{review.author}</Text>
          <Text style={styles.guestMeta}>
            {review.room} · {review.when}
          </Text>
        </View>
      </View>
      <Stars value={review.rating} />
      <Text style={styles.reviewText}>{review.text}</Text>
    </View>
  );
}

const card = {
  backgroundColor: COLORS.offWhite,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: COLORS.ashGrey,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.7 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  seeAll: { fontSize: 14, fontWeight: '600', color: COLORS.deepBurgundy },

  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  ratingCount: { fontSize: 13, color: COLORS.charcoal, opacity: 0.6 },
  stars: { flexDirection: 'row', gap: 2, marginTop: 10 },

  avatar: {
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },

  statCard: { ...card, flex: 1, padding: 14, gap: 4 },
  statValue: { fontSize: 22, fontWeight: '700', color: COLORS.charcoal, marginTop: 4 },
  statLabel: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },

  attention: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 64,
  },
  attentionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  attentionIconHigh: { backgroundColor: 'rgba(228, 71, 40, 0.12)' }, // light Vermilion tint
  attentionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  attentionDetail: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  priority: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal, marginLeft: 8 },
  priorityHigh: { color: COLORS.vermilion },
  chevron: { marginLeft: 6, opacity: 0.5 },

  roomCard: { ...card, width: 230, overflow: 'hidden' },
  roomImage: {
    height: 110,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChip: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
  },
  statusChipFree: { backgroundColor: COLORS.offWhite },
  statusText: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal },
  roomBody: { padding: 14, gap: 4 },
  roomName: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  roomArea: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginLeft: 4, flex: 1 },
  roomFooter: { justifyContent: 'space-between', marginTop: 8 },
  roomRent: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  perMonth: { fontSize: 12, fontWeight: '400', color: COLORS.charcoal },

  guest: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14 },
  guestName: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  guestMeta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },

  review: { ...card, padding: 14 },
  reviewHead: { marginLeft: 0 },
  reviewText: { fontSize: 14, lineHeight: 20, color: COLORS.charcoal, marginTop: 8 },
});

export const cardStyle = card;
