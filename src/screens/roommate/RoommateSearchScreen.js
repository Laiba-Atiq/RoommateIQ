import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import OptionChips from '../../components/OptionChips';
import PlaceField from '../../components/PlaceField';
import TextField from '../../components/TextField';
import { getSeekerProfile } from '../../services/seekerProfile';
import { PEOPLE, ROOMS, withScores } from './data/mock';
import { FeaturedCard, FeaturedPersonCard, TabHeader } from './components/Cards';

// Search: one place for rooms and people, switched at the top (segmented control),
// so nobody has to hunt between sections. Filters are tucked behind a "Filters"
// button (progressive disclosure) and results update as you change them.
const BUDGETS = { Any: null, 'Under 15k': 'u15', '15–25k': '15_25', '25–40k': '25_40', '40k+': '40p' };
const AGES = { Any: null, '18–22': [18, 22], '23–27': [23, 27], '28+': [28, 99] };

export default function RoommateSearchScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const [tab, setTab] = useState('rooms');
  const [open, setOpen] = useState(false);
  // other screens can open Search on a side, e.g. Household > Browse rooms -> Rooms
  useEffect(() => {
    if (route?.params?.tab) {
      setTab(route.params.tab);
      navigation.setParams({ tab: undefined });
    }
  }, [route?.params?.tab]); // eslint-disable-line react-hooks/exhaustive-deps
  // rooms
  const [place, setPlace] = useState('');
  const [budget, setBudget] = useState('Any');
  const [type, setType] = useState('Any');
  // roommates
  const [gender, setGender] = useState('Any');
  const [age, setAge] = useState('Any');
  const [org, setOrg] = useState('');

  const q = (v) => v.trim().toLowerCase();
  const rooms = withScores(ROOMS, mine).filter(
    (r) =>
      (!place.trim() || r.area.toLowerCase().includes(q(place))) &&
      (!BUDGETS[budget] || r.answers.budget === BUDGETS[budget]) &&
      (type === 'Any' || r.type === type)
  );
  const people = withScores(PEOPLE, mine).filter(
    (p) =>
      (gender === 'Any' || p.gender === gender) &&
      (!AGES[age] || (p.age >= AGES[age][0] && p.age <= AGES[age][1])) &&
      (!org.trim() || p.org.toLowerCase().includes(q(org))) &&
      (!place.trim() || p.area.toLowerCase().includes(q(place)))
  );

  const active =
    tab === 'rooms'
      ? [place.trim(), budget !== 'Any', type !== 'Any'].filter(Boolean).length
      : [gender !== 'Any', age !== 'Any', org.trim(), place.trim()].filter(Boolean).length;
  const results = tab === 'rooms' ? rooms : people;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Search" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.segment} accessibilityRole="tablist">
          {[['rooms', 'Rooms'], ['people', 'Roommates']].map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              style={[styles.seg, tab === key && styles.segOn]}
            >
              <Text style={[styles.segText, tab === key && styles.segTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>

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

        {open && tab === 'rooms' && (
          <View style={styles.panel}>
            <PlaceField label="Location" value={place} onChange={setPlace} />
            <OptionChips label="Budget" options={Object.keys(BUDGETS)} value={budget} onChange={setBudget} />
            <OptionChips label="Room type" options={['Any', 'Private room', 'Shared room']} value={type} onChange={setType} />
          </View>
        )}
        {open && tab === 'people' && (
          <View style={styles.panel}>
            <OptionChips label="Gender" options={['Any', 'Female', 'Male']} value={gender} onChange={setGender} />
            <OptionChips label="Age" options={Object.keys(AGES)} value={age} onChange={setAge} />
            <TextField label="University or organisation" icon="school-outline" placeholder="e.g. FAST NUCES" value={org} onChangeText={setOrg} />
            <PlaceField label="Location" value={place} onChange={setPlace} />
          </View>
        )}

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
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: COLORS.ashGrey },
  seg: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  segOn: { backgroundColor: COLORS.white },
  segText: { fontSize: 15, color: COLORS.muted },
  segTextOn: { fontWeight: '700', color: COLORS.deepBurgundy },
  filterBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  filterText: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy },
  panel: { gap: 16, padding: 16, marginBottom: 8, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  count: { fontSize: 14, color: COLORS.muted, marginVertical: 8 },
  list: { gap: 16 },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 24 },
});
