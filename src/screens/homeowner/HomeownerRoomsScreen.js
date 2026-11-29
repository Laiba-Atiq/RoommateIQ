import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import DropSegment from '../../components/DropSegment';
import { FilterSection, FilterSheet, SearchSuggest, Segmented } from '../../components/FilterSheet';
import { FeaturedCard, InfoChip, TabHeader, VerifiedChip } from '../roommate/components/Cards';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import FuseButton from './components/FuseButton';
import { VERIFICATION_LOOK } from './components/VerificationParts';
import { average, isListed, roomReviews, roomStatus } from './data/mockData';

// Rooms tab: all your listings, laid out like the room-seeker Search tab (consistency):
// a drop switch at the top (All | Available | Occupied), Filters and a "List a room" button,
// a count, then the same big photo cards.
//
// HCI notes
//  - Filters open in a bottom sheet (progressive disclosure), apply with one clear button that
//    previews the result count, and the Filters button shows how many are on.
//  - Each card shows its verification status as icon + word on the photo, and "Not listed"
//    rooms say so in the line under the title, since roommates can't see them.
//  - Delete is a Fuse button: it turns into Undo for 4 s and the room is only removed when
//    the fuse runs out (no confirmation pop-up needed).
const TYPES = [['Any', 'Any'], ['Private room', 'Private'], ['Shared room', 'Shared']];
const LISTING = [['Any', 'Any'], ['Listed', 'Listed'], ['Not listed', 'Not listed']];
const EMPTY = { place: '', type: 'Any', listing: 'Any' };
const uniq = (a) => [...new Set(a)];

export default function HomeownerRoomsScreen({ navigation }) {
  const { rooms, deleteRoom, clearLastDeleted } = useHomeownerStore();
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(false);
  // applied filters, and the draft you edit in the sheet until you press Apply
  const [f, setF] = useState(EMPTY);
  const [draft, setDraft] = useState(EMPTY);
  const set = (key) => (v) => setDraft((d) => ({ ...d, [key]: v }));
  const openSheet = () => { setDraft(f); setOpen(true); };
  // suggestions from your own rooms: city, then neighbourhoods
  const places = uniq(rooms.map((r) => r.area.split(',').pop().trim()).concat(rooms.map((r) => r.area.split(',')[0].trim())));

  const filterRooms = (x) => rooms.filter((r) => {
    const occupied = roomStatus(r) === 'Occupied';
    return (
      (tab === 'all' || (tab === 'occupied' ? occupied : !occupied)) &&
      (!x.place.trim() || r.area.toLowerCase().includes(x.place.trim().toLowerCase())) &&
      (x.type === 'Any' || r.type === x.type) &&
      (x.listing === 'Any' || (x.listing === 'Listed') === isListed(r))
    );
  });
  const shown = filterRooms(f);
  const previewCount = filterRooms(draft).length;
  const active = [f.place.trim(), f.type !== 'Any', f.listing !== 'Any'].filter(Boolean).length;

  const remove = (id) => {
    deleteRoom(id);
    clearLastDeleted(); // Undo was the fuse itself
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Rooms" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <DropSegment options={[['all', 'All'], ['available', 'Available'], ['occupied', 'Occupied']]} value={tab} onChange={setTab} />

        <View style={styles.toolRow}>
          <Pressable onPress={openSheet} accessibilityRole="button" accessibilityLabel={`Filters${active ? `, ${active} on` : ''}`} style={styles.filterBtn}>
            <Ionicons name="options-outline" size={20} color={COLORS.deepBurgundy} />
            <Text style={styles.filterText}>Filters</Text>
            {active > 0 && <View style={styles.countBadge}><Text style={styles.countText}>{active}</Text></View>}
          </Pressable>
          {/* the main action of this tab, always in reach (same as "List a new room" on Home) */}
          <Pressable
            onPress={() => goTo(navigation, 'AddRoom')}
            accessibilityRole="button"
            accessibilityLabel="List a new room"
            style={({ pressed }) => [styles.listBtn, pressed && styles.listBtnPressed]}
          >
            <Ionicons name="add" size={20} color={COLORS.white} />
            <Text style={styles.listText}>List a room</Text>
          </Pressable>
        </View>

        <FilterSheet
          visible={open}
          onClose={() => setOpen(false)}
          onReset={() => setDraft(EMPTY)}
          onApply={() => { setF(draft); setOpen(false); }}
          resultText={`Show ${previewCount} ${previewCount === 1 ? 'room' : 'rooms'}`}
        >
          <FilterSection label="Location">
            <SearchSuggest label="Location" placeholder="Search area or city" icon="location-outline" value={draft.place} onChange={set('place')} suggestions={places} />
          </FilterSection>
          <FilterSection label="Room type">
            <Segmented label="Room type" options={TYPES} value={draft.type} onChange={set('type')} />
          </FilterSection>
          <FilterSection label="Visible to roommates">
            <Segmented label="Visible to roommates" options={LISTING} value={draft.listing} onChange={set('listing')} />
          </FilterSection>
        </FilterSheet>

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
                return r.verification?.status === 'Verified' ? <VerifiedChip /> : <InfoChip icon={look.icon} text={look.label} />;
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
  toolRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  filterBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  listBtn: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, borderRadius: 22, backgroundColor: COLORS.deepBurgundy },
  listBtnPressed: { backgroundColor: COLORS.burgundyPressed },
  listText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  filterText: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy },
  countBadge: { minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  count: { fontSize: 14, color: COLORS.muted, marginVertical: 8 },
  list: { gap: 14 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 24 },
  trash: { minHeight: 44, minWidth: 44, paddingHorizontal: 10 },
});
