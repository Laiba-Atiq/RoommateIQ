import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import { getCurrentUser } from '../../services/auth';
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
  formatPKR,
  needsAttention,
  recentReviews,
  stats,
  summary,
  topGuests,
  topRooms,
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
  const firstName = (getCurrentUser()?.name ?? 'there').split(' ')[0];
  const collectedPct = Math.round((summary.rentCollected / summary.rentExpected) * 100);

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
              {summary.occupiedBeds} of {summary.totalBeds} beds occupied
            </Text>
          </View>
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          {stats.map((s) => (
            <StatCard key={s.key} icon={s.icon} value={s.value} label={s.label} />
          ))}
        </View>

        {/* Primary action */}
        <Pressable
          onPress={() => navigation.navigate('Rooms')}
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
                <AttentionRow item={item} onPress={() => navigation.navigate(item.target)} />
              </View>
            ))}
          </View>
        </View>

        {/* Top rated rooms */}
        <View style={styles.section}>
          <SectionHeader title="Top rated rooms" onSeeAll={() => navigation.navigate('Rooms')} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            style={styles.hScroll}
          >
            {topRooms.map((room) => (
              <RoomCard key={room.id} room={room} onPress={() => navigation.navigate('Rooms')} />
            ))}
          </ScrollView>
        </View>

        {/* Top rated guests */}
        <View style={styles.section}>
          <SectionHeader title="Top rated guests" />
          <View style={styles.listCard}>
            {topGuests.map((g, i) => (
              <GuestRow key={g.id} guest={g} last={i === topGuests.length - 1} />
            ))}
          </View>
        </View>

        {/* Recent reviews */}
        <View style={styles.section}>
          <SectionHeader title="Recent reviews" />
          <View style={styles.reviews}>
            {recentReviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  pressed: {
    opacity: 0.8,
  },
  hero: {
    backgroundColor: COLORS.deepBurgundy,
    borderRadius: 20,
    padding: 20,
  },
  heroLabel: {
    fontSize: 14,
    color: COLORS.offWhite,
    opacity: 0.85,
  },
  heroValue: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.offWhite,
    marginTop: 6,
  },
  heroSub: {
    fontSize: 14,
    color: COLORS.offWhite,
    opacity: 0.85,
    marginTop: 2,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(250, 250, 250, 0.25)',
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.softCyan,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  heroFooterText: {
    fontSize: 14,
    color: COLORS.offWhite,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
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
  ctaText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.offWhite,
  },
  section: {
    marginTop: 28,
  },
  listCard: {
    ...cardStyle,
    overflow: 'hidden',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ashGrey,
  },
  hScroll: {
    marginHorizontal: -20, // let cards scroll edge to edge
  },
  hList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  reviews: {
    gap: 12,
  },
});
