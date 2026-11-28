import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import OptionChips from '../../components/OptionChips';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import ConfirmDialog from './components/ConfirmDialog';
import Snackbar from './components/Snackbar';
import { EmptyState, Rating, StatusChip, cardStyle } from './components/HomeParts';
import { average, formatPKR, roomReviews, roomStatus } from './data/mockData';

const FILTERS = ['All', 'Available', 'Occupied'];

// Rooms tab: all your listings — view, delete (with Undo), or list a new one.
export default function HomeownerRoomsScreen({ navigation, route }) {
  const { rooms, deleteRoom, lastDeleted, undoDelete, clearLastDeleted } = useHomeownerStore();
  const [filter, setFilter] = useState('All');
  const [toDelete, setToDelete] = useState(null);
  const justAdded = route.params?.justAdded;

  const shown = rooms.filter((r) => {
    if (filter === 'All') return true;
    const occupied = roomStatus(r) === 'Occupied';
    return filter === 'Occupied' ? occupied : !occupied;
  });

  const confirmDelete = () => {
    deleteRoom(toDelete.id);
    setToDelete(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader title="Rooms" subtitle={`${rooms.length} listing${rooms.length === 1 ? '' : 's'}`} />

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
              <View style={styles.thumb}>
                <Ionicons name="bed-outline" size={28} color={COLORS.deepBurgundy} />
              </View>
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
                <StatusChip room={item} style={styles.chip} />
              </View>
              <Pressable
                onPress={() => setToDelete(item)}
                style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.name}`}
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.vermilion} />
              </Pressable>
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

      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this room?"
        message={toDelete ? `"${toDelete.name}" will be removed from your listings.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

      <Snackbar
        visible={!!lastDeleted}
        message={lastDeleted ? `"${lastDeleted.room.name}" deleted` : ''}
        actionLabel="Undo"
        onAction={undoDelete}
        onHide={clearLastDeleted}
      />
      <Snackbar
        visible={!!justAdded && !lastDeleted}
        message={`"${justAdded}" is now listed`}
        onHide={() => navigation.setParams({ justAdded: undefined })}
        duration={3500}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 20, paddingBottom: 90 },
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
  chip: { marginTop: 8 },
  trash: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    backgroundColor: 'rgba(228, 71, 40, 0.10)',
  },
});
