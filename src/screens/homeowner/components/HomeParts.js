import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { average, formatPKR, guestById, roomReviews, roomStatus } from '../data/mockData';
import RoomPhoto from './RoomPhoto';
import PersonPhoto from '../../../components/PersonPhoto';
import { photoFor } from '../../../constants/peoplePhotos';
import { useExpand } from '../../../components/ExpandTransition';

// Building blocks shared by the homeowner screens.

export const cardStyle = {
  backgroundColor: COLORS.offWhite,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: COLORS.ashGrey,
};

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
      <Ionicons name="star" size={14} color={COLORS.deepBurgundy} />
      <Text style={styles.ratingText}>{value ? value.toFixed(1) : 'New'}</Text>
      {count != null && <Text style={styles.ratingCount}>({count})</Text>}
    </View>
  );
}

export function Stars({ value, size = 14 }) {
  return (
    <View style={styles.stars} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= Math.round(value) ? 'star' : 'star-outline'}
          size={size}
          color={i <= Math.round(value) ? COLORS.deepBurgundy : COLORS.ashGrey}
        />
      ))}
    </View>
  );
}

export function Avatar({ name, size = 44, style }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.34 }]}>{initials}</Text>
      <PersonPhoto name={name} />
    </View>
  );
}

// Tappable stat tile (chevron hints that it opens something)
export function StatCard({ icon, value, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={styles.statTop}>
        <Ionicons name={icon} size={20} color={COLORS.deepBurgundy} />
        <Ionicons name="chevron-forward" size={16} color={COLORS.charcoal} style={styles.faint} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

// Rounded label whose strength matches the priority (text always shown)
const PRIORITY = {
  High: { bg: COLORS.deepBurgundy, fg: COLORS.offWhite, icon: 'alert-circle' },
  Medium: { bg: COLORS.ashGrey, fg: COLORS.charcoal, icon: 'remove-circle' },
  Low: { bg: COLORS.white, fg: COLORS.charcoal, icon: 'arrow-down-circle', border: COLORS.muted },
};

export function PriorityPill({ priority, style }) {
  const p = PRIORITY[priority] ?? PRIORITY.Low;
  return (
    <View style={[styles.pill, { backgroundColor: p.bg, borderWidth: 1, borderColor: p.border ?? p.bg }, style]} accessibilityLabel={`${priority} priority`}>
      <Ionicons name={p.icon} size={12} color={p.fg} />
      <Text style={[styles.pillText, { color: p.fg }]}>{priority}</Text>
    </View>
  );
}

export function AttentionRow({ item, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.attention, pressed && styles.pressed]}>
      <View style={styles.iconBox}>
        <Ionicons name={item.icon} size={20} color={COLORS.charcoal} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.attentionTitle}>{item.title}</Text>
        <Text style={styles.meta}>{item.detail}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
    </Pressable>
  );
}

export function StatusChip({ room, style }) {
  const status = roomStatus(room);
  const occupied = status === 'Occupied';
  return (
    <View style={[styles.statusChip, occupied ? styles.statusOccupied : styles.statusFree, style]}>
      <Text style={styles.statusText}>{status}</Text>
    </View>
  );
}

export function RoomCard({ room, onPress }) {
  const list = roomReviews(room.id);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.roomCard, pressed && styles.pressed]}>
      <RoomPhoto room={room} style={styles.roomImage} iconSize={34}>
        <StatusChip room={room} style={styles.chipCorner} />
      </RoomPhoto>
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
          <Rating value={average(list)} count={list.length} />
        </View>
      </View>
    </Pressable>
  );
}

export function GuestRow({ guest, rating, subtitle, onPress, last }) {
  const expand = useExpand();
  const avatarRef = useRef(null);
  // the small avatar grows into the guest profile's picture (see ExpandTransition)
  const press = onPress && (() => expand.open(avatarRef.current, { key: `guest:${guest.id}`, source: photoFor(guest.name), radius: 22 }, onPress));
  return (
    <Pressable
      onPress={press}
      style={({ pressed }) => [styles.guest, !last && styles.divider, pressed && styles.pressed]}
    >
      {/* margin sits on the wrapper so the measured spot is exactly the picture */}
      <View ref={avatarRef} collapsable={false} style={styles.avatarSlot}>
        <Avatar name={guest.name} style={styles.noMargin} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.name}>{guest.name}</Text>
        <Text style={styles.meta}>{subtitle ?? guest.place}</Text>
      </View>
      {rating != null && <Rating value={rating} />}
      <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
    </Pressable>
  );
}

// Review a guest left on a room. Tapping the author opens their profile.
export function ReviewCard({ review, roomName, onAuthorPress }) {
  const guest = guestById(review.guestId);
  return (
    <View style={styles.review}>
      <Pressable onPress={onAuthorPress} style={styles.row} hitSlop={6}>
        <Avatar name={guest.name} size={36} />
        <View style={styles.flex}>
          <Text style={[styles.name, onAuthorPress && styles.link]}>{guest.name}</Text>
          <Text style={styles.meta}>
            {roomName ? `${roomName} · ` : ''}
            {review.when}
          </Text>
        </View>
      </Pressable>
      <Stars value={review.rating} />
      <Text style={styles.reviewText}>{review.text}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, text }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={36} color={COLORS.deepBurgundy} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {text ? <Text style={styles.emptyText}>{text}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.4 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  link: { color: COLORS.deepBurgundy },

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
    overflow: 'hidden',
  },
  avatarText: { fontWeight: '700', color: COLORS.charcoal },
  avatarSlot: { marginRight: 12 },
  noMargin: { marginRight: 0 },

  statCard: { ...cardStyle, flex: 1, padding: 14, gap: 4 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', color: COLORS.charcoal, marginTop: 4 },
  statLabel: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },

  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginLeft: 8,
  },
  pillText: { fontSize: 12, fontWeight: '700' },

  attention: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 64,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  attentionTitle: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  chevron: { marginLeft: 6, opacity: 0.5 },

  statusChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusOccupied: { backgroundColor: COLORS.ashGrey },
  statusFree: { backgroundColor: COLORS.softCyan },
  statusText: { fontSize: 12, fontWeight: '700', color: COLORS.charcoal },
  chipCorner: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: COLORS.offWhite,
  },

  roomCard: { ...cardStyle, width: 230, overflow: 'hidden' },
  roomImage: {
    height: 110,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomBody: { padding: 14, gap: 4 },
  roomName: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  roomArea: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginLeft: 4, flex: 1 },
  roomFooter: { justifyContent: 'space-between', marginTop: 8 },
  roomRent: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  perMonth: { fontSize: 12, fontWeight: '400', color: COLORS.charcoal },

  guest: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },

  review: { ...cardStyle, padding: 14 },
  reviewText: { fontSize: 14, lineHeight: 20, color: COLORS.charcoal, marginTop: 8 },

  empty: { alignItems: 'center', padding: 32, gap: 8 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.charcoal },
  emptyText: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7, textAlign: 'center' },
});
