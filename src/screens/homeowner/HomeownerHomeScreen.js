import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import {
  AttentionRow,
  GuestRow,
  ReviewCard,
  RoomCard,
  SectionHeader,
  StatCard,
  cardStyle,
} from './components/HomeParts';
import {
  average,
  formatPKR,
  guestRating,
  guests,
  CATEGORY_ICONS,
  PRIORITY_ORDER,
  reviews,
  roomReviews,
  summary,
} from './data/mockData';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

// Homeowner Home: at-a-glance status first, then what needs action,
// then best-performing rooms and guests, then latest reviews.
export default function HomeownerHomeScreen({ navigation }) {
  const { rooms, roomById, requests, activeRequestsCount, conversations, profile } = useHomeownerStore();
  const firstName = profile.name.split(' ')[0];
  const collectedPct = Math.round((summary.rentCollected / summary.rentExpected) * 100);

  const totalBeds = rooms.reduce((s, r) => s + r.beds, 0);
  const occupiedBeds = rooms.reduce((s, r) => s + r.occupiedBeds, 0);

  const topRooms = [...rooms]
    .sort((a, b) => average(roomReviews(b.id)) - average(roomReviews(a.id)))
    .slice(0, 3);
  const topGuests = [...guests].sort((a, b) => guestRating(b) - guestRating(a)).slice(0, 3);
  const recent = reviews.slice(0, 2);

  // Most urgent unresolved maintenance (High/Medium) first, then other to-dos
  const urgentRequests = requests
    .filter((r) => r.status !== 'Resolved' && r.priority !== 'Low')
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, 2)
    .map((r) => ({
      id: r.id,
      icon: CATEGORY_ICONS[r.category],
      title: r.title,
      detail: `${roomById(r.roomId)?.name ?? 'Removed listing'} · ${r.status === 'Open' ? `reported ${r.history.Open.toLowerCase()}` : 'in progress'}`,
      priority: r.priority,
      target: { screen: 'MaintenanceDetail', params: { requestId: r.id } },
    }));
  // Unanswered room inquiries
  const newInquiries = conversations.filter((c) => c.kind === 'inquiry' && c.unread > 0);
  const inquiryRooms = [...new Set(newInquiries.map((c) => roomById(c.roomId)?.name).filter(Boolean))];
  const inquiryRow = newInquiries.length
    ? {
        id: 'inquiries',
        icon: 'chatbubble-ellipses-outline',
        title: `${newInquiries.length} new room inquir${newInquiries.length > 1 ? 'ies' : 'y'}`,
        detail: `${inquiryRooms.join(', ')} · reply to keep them interested`,
        target: { screen: 'Messages', params: { filter: 'Inquiries' } },
      }
    : null;
  // Rooms hidden from roommates that are waiting on the owner (not ones in review)
  const toVerify = rooms.filter((r) => ['Not submitted', 'Needs changes'].includes(r.verification?.status));
  const verifyRow = toVerify.length
    ? {
        id: 'verify',
        icon: 'shield-outline',
        title:
          toVerify[0].verification.status === 'Needs changes'
            ? 'Verification needs changes'
            : `${toVerify.length} room${toVerify.length > 1 ? 's' : ''} not listed yet`,
        detail: `${toVerify.map((r) => r.name).join(', ')} · hidden until verified`,
        target: { screen: 'RoomVerification', params: { roomId: toVerify[0].id } },
      }
    : null;
  const needsAttention = [urgentRequests[0], verifyRow, inquiryRow, ...urgentRequests.slice(1)].filter(Boolean);

  const stats = [
    { key: 'listings', icon: 'bed-outline', value: String(rooms.length), label: 'Listings', to: 'Rooms' },
    { key: 'rating', icon: 'star-outline', value: average(reviews).toFixed(1), label: 'Avg rating', to: 'Reviews' },
    { key: 'requests', icon: 'construct-outline', value: String(activeRequestsCount), label: 'Open requests', to: 'Maintenance' },
  ];

  const openGuest = (guestId) => goTo(navigation, 'GuestProfile', { guestId });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />
      <HomeownerHeader subtitle={`${greeting()},`} title={firstName} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Monthly summary */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Rent collected · {summary.month}</Text>
          <Text style={styles.heroValue}>{formatPKR(summary.rentCollected)}</Text>
          <Text style={styles.heroSub}>
            of {formatPKR(summary.rentExpected)} expected ({collectedPct}%)
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${collectedPct}%` }]} />
          </View>
          <View style={styles.heroFooter}>
            <Ionicons name="people-outline" size={16} color={COLORS.softCyan} />
            <Text style={styles.heroFooterText}>
              {occupiedBeds} of {totalBeds} beds occupied
            </Text>
          </View>
        </View>

        {/* Quick stats — each opens its page */}
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <StatCard
              key={s.key}
              icon={s.icon}
              value={s.value}
              label={s.label}
              onPress={() => goTo(navigation, s.to)}
            />
          ))}
        </View>

        {/* Primary action */}
        <Pressable
          onPress={() => goTo(navigation, 'AddRoom')}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={22} color={COLORS.offWhite} />
          <Text style={styles.ctaText}>List a new room</Text>
        </Pressable>

        {/* Needs attention */}
        <View style={styles.section}>
          <SectionHeader title="Needs your attention" />
          <View style={styles.listCard}>
            {needsAttention.map((item, i) => (
              <View key={item.id} style={i < needsAttention.length - 1 && styles.divider}>
                <AttentionRow
                  item={item}
                  onPress={() => goTo(navigation, item.target.screen, item.target.params)}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Top rated rooms */}
        {topRooms.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Top rated rooms" onSeeAll={() => goTo(navigation, 'Rooms')} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              style={styles.hScroll}
            >
              {topRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onPress={() => goTo(navigation, 'RoomDetail', { roomId: room.id })}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Top rated guests */}
        <View style={styles.section}>
          <SectionHeader title="Top rated guests" />
          <View style={styles.listCard}>
            {topGuests.map((g, i) => (
              <GuestRow
                key={g.id}
                guest={g}
                rating={guestRating(g)}
                subtitle={`${g.place} · ${g.roomsRented.length} room${g.roomsRented.length > 1 ? 's' : ''} rented`}
                last={i === topGuests.length - 1}
                onPress={() => openGuest(g.id)}
              />
            ))}
          </View>
        </View>

        {/* Recent reviews */}
        <View style={styles.section}>
          <SectionHeader title="Recent reviews" onSeeAll={() => goTo(navigation, 'Reviews')} />
          <View style={styles.reviews}>
            {recent.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                roomName={roomById(r.roomId)?.name}
                onAuthorPress={() => openGuest(r.guestId)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 20, paddingBottom: 130 }, // room for the floating tab bar
  pressed: { opacity: 0.8 },
  hero: { backgroundColor: COLORS.deepBurgundy, borderRadius: 20, padding: 20 },
  heroLabel: { fontSize: 14, color: COLORS.offWhite, opacity: 0.85 },
  heroValue: { fontSize: 30, fontWeight: '700', color: COLORS.offWhite, marginTop: 6 },
  heroSub: { fontSize: 14, color: COLORS.offWhite, opacity: 0.85, marginTop: 2 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(250, 250, 250, 0.25)',
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: COLORS.softCyan },
  heroFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  heroFooterText: { fontSize: 14, color: COLORS.offWhite },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cta: {
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.deepBurgundy,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  ctaText: { fontSize: 16, fontWeight: '600', color: COLORS.offWhite },
  section: { marginTop: 28 },
  listCard: { ...cardStyle, overflow: 'hidden' },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  hScroll: { marginHorizontal: -20 },
  hList: { paddingHorizontal: 20, gap: 12 },
  reviews: { gap: 12 },
});
