import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import DropSegment from '../../components/DropSegment';
import { ChipSelect, FilterSection, FilterSheet, SearchSuggest, Segmented } from '../../components/FilterSheet';
import { getSeekerProfile } from '../../services/seekerProfile';
import { PEOPLE, ROOMS, withScores } from './data/mock';
import { FeaturedCard, FeaturedPersonCard, TabHeader } from './components/Cards';

// Search: one place for rooms and people, switched at the top (segmented control),
// so nobody has to hunt between sections. Filters open in a bottom sheet behind a
// "Filters" button (progressive disclosure); changes apply when you press
// "Apply filters", which previews how many results you'll get.
const BUDGETS = { Any: null, 'Under 15k': 'u15', '15–25k': '15_25', '25–40k': '25_40', '40k+': '40p' };
const AGES = { Any: null, '18–22': [18, 22], '23–27': [23, 27], '28+': [28, 99] };
const EMPTY = { place: '', budget: 'Any', type: 'Any', gender: 'Any', age: 'Any', org: '' };
const uniq = (a) => [...new Set(a)];
// suggestions: cities first, then neighbourhoods, taken from the listings themselves
const parts = (area) => area.split(',').map((x) => x.trim());
const ALL = [...ROOMS, ...PEOPLE];
const PLACES = uniq(ALL.map((x) => parts(x.area).pop()).concat(ALL.map((x) => parts(x.area)[0])));
const ORGS = uniq(PEOPLE.map((p) => p.org));
const q = (v) => v.trim().toLowerCase();
const filterRooms = (f) => ROOMS.filter(
  (r) =>
    (!f.place.trim() || r.area.toLowerCase().includes(q(f.place))) &&
    (!BUDGETS[f.budget] || r.answers.budget === BUDGETS[f.budget]) &&
    (f.type === 'Any' || r.type === f.type)
);
const filterPeople = (list, f) => list.filter(
  (p) =>
    (f.gender === 'Any' || p.gender === f.gender) &&
    (!AGES[f.age] || (p.age >= AGES[f.age][0] && p.age <= AGES[f.age][1])) &&
    (!f.org.trim() || p.org.toLowerCase().includes(q(f.org))) &&
    (!f.place.trim() || p.area.toLowerCase().includes(q(f.place)))
);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function RoommateSearchScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const [tab, setTab] = useState('rooms');
  const [open, setOpen] = useState(false);
  // Home can open Search on a given tab, with the filters showing
  useEffect(() => {
    if (route?.params?.tab) setTab(route.params.tab);
    if (route?.params?.filters) setOpen(true);
  }, [route?.params]);
  // applied filters, and the draft you edit in the sheet until you press Apply
  const [f, setF] = useState(EMPTY);
  const [draft, setDraft] = useState(EMPTY);
  const set = (key) => (v) => setDraft((d) => ({ ...d, [key]: v }));
  const openSheet = () => { setDraft(f); setOpen(true); };

  const scored = withScores(PEOPLE, mine);
  const rooms = filterRooms(f);
  const people = filterPeople(scored, f);
  const active =
    tab === 'rooms'
      ? [f.place.trim(), f.budget !== 'Any', f.type !== 'Any'].filter(Boolean).length
      : [f.gender !== 'Any', f.age !== 'Any', f.org.trim(), f.place.trim()].filter(Boolean).length;
  const results = tab === 'rooms' ? rooms : people;
  const preview = tab === 'rooms'
    ? plural(filterRooms(draft).length, 'room', 'rooms')
    : plural(filterPeople(scored, draft).length, 'person', 'people');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Search" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <DropSegment options={[['rooms', 'Rooms'], ['people', 'Roommates']]} value={tab} onChange={setTab} />

        <Pressable onPress={openSheet} accessibilityRole="button" accessibilityLabel={`Filters${active ? `, ${active} on` : ''}`} style={styles.filterBtn}>
          <Ionicons name="options-outline" size={20} color={COLORS.deepBurgundy} />
          <Text style={styles.filterText}>Filters</Text>
          {active > 0 && <View style={styles.countBadge}><Text style={styles.countText}>{active}</Text></View>}
        </Pressable>

        <FilterSheet
          visible={open}
          onClose={() => setOpen(false)}
          onReset={() => setDraft(EMPTY)}
          onApply={() => { setF(draft); setOpen(false); }}
          resultText={`Show ${preview}`}
        >
          <FilterSection label="Location">
            <SearchSuggest label="Location" placeholder="Search area or city" icon="location-outline" value={draft.place} onChange={set('place')} suggestions={PLACES} />
          </FilterSection>
          {tab === 'rooms' ? (
            <>
              <FilterSection label="Room type">
                <Segmented label="Room type" options={[['Any', 'Any'], ['Private room', 'Private'], ['Shared room', 'Shared']]} value={draft.type} onChange={set('type')} />
              </FilterSection>
              <FilterSection label="Budget per month">
                <ChipSelect label="Budget per month" options={Object.keys(BUDGETS)} value={draft.budget} onChange={set('budget')} />
              </FilterSection>
            </>
          ) : (
            <>
              <FilterSection label="Gender">
                <Segmented label="Gender" options={[['Any', 'Any'], ['Female', 'Female'], ['Male', 'Male']]} value={draft.gender} onChange={set('gender')} />
              </FilterSection>
              <FilterSection label="Age">
                <ChipSelect label="Age" options={Object.keys(AGES)} value={draft.age} onChange={set('age')} />
              </FilterSection>
              <FilterSection label="University or organisation">
                <SearchSuggest label="University or organisation" placeholder="e.g. FAST NUCES" icon="school-outline" value={draft.org} onChange={set('org')} suggestions={ORGS} />
              </FilterSection>
            </>
          )}
        </FilterSheet>

        <Text style={styles.count}>
          {results.length} {tab === 'rooms' ? (results.length === 1 ? 'room' : 'rooms') : results.length === 1 ? 'person' : 'people'} · best match first
        </Text>
        <View style={styles.list}>
          {tab === 'rooms'
            ? rooms.map((r) => <FeaturedCard key={r.id} room={r} onPress={() => navigation.navigate('SeekerRoomDetail', { roomId: r.id })} />)
            : people.map((p) => <FeaturedPersonCard key={p.id} person={p} onPress={() => navigation.navigate('PersonProfile', { personId: p.id })} />)}
          {results.length === 0 && <Text style={styles.empty}>Nothing matches these filters. Try removing one.</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 100 },
  filterBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, alignSelf: 'flex-start' },
  filterText: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy },
  countBadge: { minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  count: { fontSize: 14, color: COLORS.muted, marginVertical: 8 },
  list: { gap: 14 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 24 },
});
