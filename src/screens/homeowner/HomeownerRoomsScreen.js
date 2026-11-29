import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import DropSegment from '../../components/DropSegment';
import OptionChips from '../../components/OptionChips';
import PlaceField from '../../components/PlaceField';
import { FeaturedCard, InfoChip, TabHeader } from '../roommate/components/Cards';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import FuseButton from './components/FuseButton';
import { VERIFICATION_LOOK } from './components/VerificationParts';
import { average, isListed, roomReviews, roomStatus } from './data/mockData';

// Rooms tab: all your listings, laid out like the room-seeker Search tab (consistency):
// a drop switch at the top (All | Available | Occupied), collapsible Filters, a count,
// then the same big photo cards.
//
// HCI notes
//  - Filters are tucked away until needed (progressive disclosure) and show how many are on.
//  - Each card shows its verification status as icon + word on the photo, and "Not listed"
//    rooms say so in the line under the title, since roommates can't see them.
//  - Delete is a Fuse button: it turns into Undo for 4 s and the room is only removed when
//    the fuse runs out (no confirmation pop-up needed).
const TYPES = ['Any', 'Private room', 'Shared room'];
const LISTING = ['Any', 'Listed', 'Not listed'];

export default function HomeownerRoomsScreen({ navigation }) {
  const { rooms, deleteRoom, clearLastDeleted } = useHomeownerStore();
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState('');
  const [type, setType] = useState('Any');
  const [listing, setListing] = useState('Any');

  const shown = rooms.filter((r) => {
    const occupied = roomStatus(r) === 'Occupied';
    return (
      (tab === 'all' || (tab === 'occupied' ? occupied : !occupied)) &&
      (!place.trim() || r.area.toLowerCase().includes(place.trim().toLowerCase())) &&
      (type === 'Any' || r.type === type) &&
      (listing === 'Any' || (listing === 'Listed') === isListed(r))
    );
  });
  const active = [place.trim(), type !== 'Any', listing !== 'Any'].filter(Boolean).length;

  const remove = (id) => {
    deleteRoom(id);
    clearLastDeleted(); // Undo was the fuse itself
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Rooms" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <DropSegment options={[['all', 'All'], ['available', 'Available'], ['occupied', 'Occupied']]} value={tab} onChange={setTab} />

        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={styles.filterBtn}
        >
          <Ionicons name="options-outline" size={20} color={COLORS.deepBurgundy} />
          <Text style={styles.filterText}>Filters{active ? ` (${active})` : ''}</Text>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.muted} />
        </Pressable>

        {open && (
          <View style={styles.panel}>
            <PlaceField label="Location" value={place} onChange={setPlace} />
            <OptionChips label="Room type" options={TYPES} value={type} onChange={setType} />
            <OptionChips label="Visible to roommates" options={LISTING} value={listing} onChange={setListing} />
          </View>
        )}

        <Text style={styles.count}>
          {shown.length} {shown.length === 1 ? 'room' : 'rooms'}
        </Text>
        <View style={styles.list}>
          {shown.map((r) => (
            <FeaturedCard
              key={r.id}
              room={{
                id: r.id,
                title: r.name,
                area: r.area,
                rent: r.rent,
                photo: r.photo,
                rating: average(roomReviews(r.id)),
                reviewCount: roomReviews(r.id).length,
                tag: `${isListed(r) ? '' : 'Not listed · '}${r.occupiedBeds}/${r.beds} bed${r.beds > 1 ? 's' : ''} taken`,
              }}
              badge={(() => {
                const look = VERIFICATION_LOOK[r.verification?.status] ?? VERIFICATION_LOOK['Not submitted'];
                return <InfoChip icon={look.icon} text={look.label} />;
              })()}
              corner={
                <FuseButton
                  label={`Delete ${r.name}`}
                  iconOnly
                  icon="trash-outline"
                  doneLabel={`Deleting ${r.name}`}
                  size="sm"
                  radius={22}
                  commitOn="fuseEnd"
                  background={COLORS.white}
                  borderColor={COLORS.vermilion}
                  color={COLORS.vermilion}
                  accessibilityHint="Deletes this listing after 4 seconds unless you tap Undo"
                  onCommit={() => remove(r.id)}
                  style={styles.trash}
                />
              }
              onPress={() => goTo(navigation, 'RoomDetail', { roomId: r.id })}
            />
          ))}
          {shown.length === 0 && (
            <Text style={styles.empty}>
              {rooms.length ? 'Nothing matches these filters. Try removing one.' : 'No rooms listed yet. Use "List a new room" on Home.'}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 100 }, // room for the floating tab bar
  filterBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  filterText: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy },
  panel: { gap: 16, padding: 16, marginBottom: 8, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  count: { fontSize: 14, color: COLORS.muted, marginVertical: 8 },
  list: { gap: 14 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 24 },
  trash: { minHeight: 44, minWidth: 44, paddingHorizontal: 10 },
});
