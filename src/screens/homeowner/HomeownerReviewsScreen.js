import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import OptionChips from '../../components/OptionChips';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import { EmptyState, ReviewCard, Stars, cardStyle } from './components/HomeParts';
import { average, reviews } from './data/mockData';

// Every rating guests have given your rooms: overall score, breakdown by
// stars, and the full list (filterable by room).
export default function HomeownerReviewsScreen({ navigation, route }) {
  const { rooms, roomById } = useHomeownerStore();
  const initialRoom = route.params?.roomId ? roomById(route.params.roomId)?.name : null;
  const [filter, setFilter] = useState(initialRoom ?? 'All rooms');

  const roomNames = ['All rooms', ...rooms.map((r) => r.name)];
  const shown =
    filter === 'All rooms' ? reviews : reviews.filter((r) => roomById(r.roomId)?.name === filter);
  const avg = average(shown);

  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: shown.filter((r) => r.rating === star).length,
  }));

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={shown}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Ratings & reviews"
              subtitle="What guests say about your rooms"
              onBack={() => navigation.goBack()}
            />

            {/* Summary */}
            <View style={styles.summary}>
              <View style={styles.scoreBox}>
                <Text style={styles.score}>{shown.length ? avg.toFixed(1) : '–'}</Text>
                <Stars value={avg} size={16} />
                <Text style={styles.total}>
                  {shown.length} review{shown.length === 1 ? '' : 's'}
                </Text>
              </View>
              <View style={styles.bars}>
                {counts.map(({ star, count }) => (
                  <View key={star} style={styles.barRow}>
                    <Text style={styles.barLabel}>{star}★</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: shown.length ? `${(count / shown.length) * 100}%` : 0 },
                        ]}
                      />
                    </View>
                    <Text style={styles.barCount}>{count}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.filter}>
              <OptionChips options={roomNames} value={filter} onChange={setFilter} />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ReviewCard
            review={item}
            roomName={roomById(item.roomId)?.name}
            onAuthorPress={() => goTo(navigation, 'GuestProfile', { guestId: item.guestId })}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="star-outline" title="No reviews yet" text="Reviews for this room will appear here." />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  sep: { height: 12 },
  summary: { ...cardStyle, flexDirection: 'row', padding: 16, gap: 16 },
  scoreBox: { alignItems: 'center', justifyContent: 'center', minWidth: 90 },
  score: { fontSize: 40, fontWeight: '700', color: COLORS.charcoal },
  total: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 6 },
  bars: { flex: 1, justifyContent: 'center', gap: 6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 26, fontSize: 13, color: COLORS.charcoal },
  barTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: COLORS.ashGrey, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4, backgroundColor: COLORS.deepBurgundy },
  barCount: { width: 18, fontSize: 13, color: COLORS.charcoal, textAlign: 'right' },
  filter: { marginTop: 18, marginBottom: 16 },
});
