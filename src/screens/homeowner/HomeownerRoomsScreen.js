import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import OptionChips from '../../components/OptionChips';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import FuseButton from './components/FuseButton';
import { EmptyState, Rating, StatusChip, cardStyle } from './components/HomeParts';
import { VerificationBadge } from './components/VerificationParts';
import RoomPhoto from './components/RoomPhoto';
import { average, formatPKR, isListed, roomReviews, roomStatus } from './data/mockData';

const FILTERS = ['All', 'Available', 'Occupied'];

// Rooms tab: all your listings — view, delete, or list a new one.
// Delete is a Fuse button: it turns into Undo for 4 s and the room is only
// removed when the fuse runs out (no confirmation pop-up needed).
// Rooms that aren't verified yet are flagged, because roommates can't see them.
export default function HomeownerRoomsScreen({ navigation }) {
  const { rooms, deleteRoom, clearLastDeleted } = useHomeownerStore();
  const [filter, setFilter] = useState('All');

  // Rooms hidden from roommates. Ones that need fixing come first.
  const unlisted = rooms
    .filter((r) => !isListed(r))
    .sort((a, b) => (b.verification?.status === 'Needs changes') - (a.verification?.status === 'Needs changes'));
  const needsAction = unlisted.filter((r) => r.verification?.status !== 'In review');

  const shown = rooms.filter((r) => {
    if (filter === 'All') return true;
    const occupied = roomStatus(r) === 'Occupied';
    return filter === 'Occupied' ? occupied : !occupied;
  });

  const remove = (id) => {
    deleteRoom(id);
    clearLastDeleted(); // Undo was the fuse itself
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader
        title="Rooms"
        subtitle={`${rooms.length - unlisted.length} listed${unlisted.length ? ` · ${unlisted.length} not listed yet` : ''}`}
      />

      <FlatList
        data={shown}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <View style={styles.top}>
            <Pressable
              onPress={() => goTo(navigation, 'AddRoom')}
              style={({ pressed }) => [styles.add, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle-outline" size={22} color={COLORS.offWhite} />
              <Text style={styles.addText}>List a new room</Text>
            </Pressable>
            {needsAction.length > 0 && (
              <Pressable
                onPress={() => goTo(navigation, 'RoomVerification', { roomId: needsAction[0].id })}
                style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Ionicons name="shield-outline" size={22} color={COLORS.vermilion} />
                <View style={styles.flex}>
                  <Text style={styles.bannerTitle}>
                    {needsAction.length} room{needsAction.length > 1 ? 's' : ''} hidden from roommates
                  </Text>
                  <Text style={styles.bannerText}>
                    {needsAction[0].verification?.status === 'Needs changes'
                      ? `${needsAction[0].name}: a document needs replacing`
                      : `Upload documents for ${needsAction[0].name} to get it listed`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} />
              </Pressable>
            )}
            <OptionChips options={FILTERS} value={filter} onChange={setFilter} />
          </View>
        }
        renderItem={({ item }) => {
          const list = roomReviews(item.id);
          return (
            <Pressable
              onPress={() => goTo(navigation, 'RoomDetail', { roomId: item.id })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <RoomPhoto room={item} style={styles.thumb} />
              <View style={styles.flex}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.type} · {item.area}
                </Text>
                <View style={styles.row}>
                  <Text style={styles.rent}>
                    {formatPKR(item.rent)}
                    <Text style={styles.perMonth}>/mo</Text>
                  </Text>
                  <Rating value={average(list)} count={list.length} />
                </View>
                <View style={styles.badges}>
                  {isListed(item) ? (
                    <StatusChip room={item} />
                  ) : (
                    <View style={styles.hidden}>
                      <Ionicons name="eye-off-outline" size={12} color={COLORS.charcoal} />
                      <Text style={styles.hiddenText}>Not listed</Text>
                    </View>
                  )}
                  <VerificationBadge status={item.verification?.status} />
                </View>
              </View>
              <FuseButton
                label={`Delete ${item.name}`}
                iconOnly
                icon="trash-outline"
                doneLabel={`Deleting ${item.name}`}
                size="sm"
                radius={18}
                commitOn="fuseEnd"
                background={COLORS.offWhite}
                borderColor={COLORS.vermilion}
                color={COLORS.vermilion}
                accessibilityHint="Deletes this listing after 4 seconds unless you tap Undo"
                onCommit={() => remove(item.id)}
                style={styles.trash}
              />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="bed-outline"
            title={rooms.length ? `No ${filter.toLowerCase()} rooms` : 'No rooms listed yet'}
            text={rooms.length ? 'Try another filter.' : 'Tap "List a new room" to add your first listing.'}
          />
        }
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 20, paddingBottom: 130 }, // room for the floating tab bar
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  sep: { height: 12 },
  top: { gap: 14, marginBottom: 16 },
  add: {
    height: 54,
    borderRadius: 14,
    backgroundColor: COLORS.deepBurgundy,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addText: { fontSize: 16, fontWeight: '600', color: COLORS.offWhite },
  card: { ...cardStyle, flexDirection: 'row', padding: 12, alignItems: 'flex-start' },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  rent: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  perMonth: { fontSize: 12, fontWeight: '400', color: COLORS.charcoal },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.vermilion,
    backgroundColor: 'rgba(228, 71, 40, 0.06)',
  },
  hidden: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.ashGrey,
  },
  hiddenText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  bannerTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  bannerText: { fontSize: 13, color: COLORS.charcoal, opacity: 0.75, marginTop: 2 },
  trash: { marginLeft: 6, minHeight: 44, minWidth: 44, paddingHorizontal: 10 },
});
