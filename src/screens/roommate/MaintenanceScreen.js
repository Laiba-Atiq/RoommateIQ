import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import TextField from '../../components/TextField';
import OptionChips from '../../components/OptionChips';
import AuthButton from '../../components/AuthButton';
import { CATEGORIES, URGENCY, addRequest, useHousehold } from '../../services/household';
import { RequestCard } from '../homeowner/components/MaintenanceParts';
import { AddButton, Card, ToolScreen, toolStyles } from './components/HouseholdParts';

// Maintenance: laid out like the homeowner Maintenance tab (consistency): Active /
// Resolved / All filters with counts, then request cards, each showing its progress
// as three named steps (Open, In progress, Resolved).
//
// HCI notes
//  - Filter chips show their counts, e.g. "Active (2)", so you know what is behind each.
//  - Progress is steps with ticks and words, never colour alone.
//  - Reporting is a title plus two quick taps (what kind, how urgent); details are optional.
//  - You can report problems and follow them, but only the homeowner moves a request along
//    (Open, In progress, Resolved), so the steps here are display only.
//  - A one-line note says who updates progress, so the steps don't look broken.
const FILTERS = ['Active', 'Resolved', 'All'];
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
const EMPTY = {
  Active: 'No active requests. Everything is fixed.',
  Resolved: 'Nothing resolved yet.',
  All: 'No requests yet.',
};

export default function MaintenanceScreen({ navigation }) {
  const { requests } = useHousehold();
  const [filter, setFilter] = useState('Active');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [priority, setPriority] = useState('Medium');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);

  const active = requests.filter((r) => r.status !== 'Resolved').sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  const resolved = requests.filter((r) => r.status === 'Resolved');
  const counts = { Active: active.length, Resolved: resolved.length, All: requests.length };
  const shown = filter === 'Active' ? active : filter === 'Resolved' ? resolved : [...active, ...resolved];
  const label = (f) => `${f} (${counts[f]})`;
  const titleErr = tried && title.trim().length < 3 ? 'Say what is wrong, e.g. Tap is leaking' : '';

  const save = () => {
    setTried(true);
    if (title.trim().length < 3) return;
    addRequest({ title: title.trim(), category, priority, description: note.trim() });
    setTitle('');
    setNote('');
    setCategory('Plumbing');
    setPriority('Medium');
    setTried(false);
    setOpen(false);
  };

  return (
    <ToolScreen navigation={navigation} title="Maintenance">
      <ScrollView contentContainerStyle={toolStyles.content} keyboardShouldPersistTaps="handled">
        <AddButton label="Report a problem" open={open} onPress={() => setOpen(!open)} />
        {open && (
          <Card style={toolStyles.form}>
            <TextField label="What is wrong?" icon="build-outline" placeholder="e.g. Tap is leaking" value={title} onChangeText={setTitle} error={titleErr} />
            <OptionChips label="What kind?" options={CATEGORIES} value={category} onChange={setCategory} />
            <OptionChips label="How urgent?" options={URGENCY} value={priority} onChange={setPriority} />
            <TextField label="More details (optional)" icon="create-outline" placeholder="Anything that helps fix it" value={note} onChangeText={setNote} />
            <AuthButton title="Send request" icon="send" variant="primary" onPress={save} />
          </Card>
        )}

        <Text style={styles.note}>Your homeowner updates the progress of each request.</Text>
        <OptionChips options={FILTERS.map(label)} value={label(filter)} onChange={(l) => setFilter(l.split(' (')[0])} />

        {shown.map((r) => (
          <View key={r.id} style={styles.item}>
            <RequestCard request={r} roomName="Your home" />
          </View>
        ))}
        {shown.length === 0 && <Text style={styles.empty}>{EMPTY[filter]}</Text>}
      </ScrollView>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  item: { gap: 8 },
  note: { fontSize: 14, color: '#5E5E5E' },
  empty: { fontSize: 15, color: '#5E5E5E', textAlign: 'center', marginTop: 24 },
});
