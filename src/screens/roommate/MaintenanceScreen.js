import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import COLORS from '../../constants/colors';
import TextField from '../../components/TextField';
import OptionChips from '../../components/OptionChips';
import AuthButton from '../../components/AuthButton';
import { PLACES, URGENCY, addRequest, nameOf, setRequestStatus, useHousehold } from '../../services/household';
import { AddButton, Card, Pill, SmallButton, SummaryCard, ToolScreen, toolStyles } from './components/HouseholdParts';

// Maintenance: report a problem, then watch it go from Open to In progress to Fixed.
//
// HCI notes
//  - Status is an icon + a word on every request, and a count summary sits on top.
//  - Reporting is three quick taps (where, how urgent) plus a title; the note is optional.
//  - Marking something fixed can be undone with "Reopen" (user control and freedom).
const STATUS = {
  open: { icon: 'alert-circle-outline', text: 'Open' },
  progress: { icon: 'construct-outline', text: 'In progress' },
  fixed: { icon: 'checkmark-circle', text: 'Fixed' },
};

export default function MaintenanceScreen({ navigation }) {
  const { requests } = useHousehold();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('Kitchen');
  const [urgency, setUrgency] = useState('Medium');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);

  const count = (s) => requests.filter((r) => r.status === s).length;
  const titleErr = tried && title.trim().length < 3 ? 'Say what is wrong, e.g. Tap is leaking' : '';

  const save = () => {
    setTried(true);
    if (title.trim().length < 3) return;
    addRequest({ title: title.trim(), place, urgency, note: note.trim() });
    setTitle('');
    setNote('');
    setPlace('Kitchen');
    setUrgency('Medium');
    setTried(false);
    setOpen(false);
  };

  return (
    <ToolScreen navigation={navigation} title="Maintenance">
      <ScrollView contentContainerStyle={toolStyles.content} keyboardShouldPersistTaps="handled">
        <SummaryCard>
          <View style={styles.counts}>
            {['open', 'progress', 'fixed'].map((s) => (
              <View key={s} style={styles.count} accessible accessibilityLabel={`${count(s)} ${STATUS[s].text}`}>
                <Text style={styles.num}>{count(s)}</Text>
                <Text style={styles.cap}>{STATUS[s].text}</Text>
              </View>
            ))}
          </View>
        </SummaryCard>

        <AddButton label="Report a problem" open={open} onPress={() => setOpen(!open)} />
        {open && (
          <Card style={toolStyles.form}>
            <TextField label="What is wrong?" icon="build-outline" placeholder="e.g. Tap is leaking" value={title} onChangeText={setTitle} error={titleErr} />
            <OptionChips label="Where?" options={PLACES} value={place} onChange={setPlace} />
            <OptionChips label="How urgent?" options={URGENCY} value={urgency} onChange={setUrgency} />
            <TextField label="More details (optional)" icon="create-outline" placeholder="Anything that helps fix it" value={note} onChangeText={setNote} />
            <AuthButton title="Send request" icon="send" variant="primary" onPress={save} />
          </Card>
        )}

        <Text style={toolStyles.heading} accessibilityRole="header">Requests</Text>
        {requests.map((r) => {
          const st = STATUS[r.status];
          return (
            <Card key={r.id}>
              <View style={styles.top}>
                <Text style={[toolStyles.rowTitle, styles.flex]}>{r.title}</Text>
                <Pill icon={st.icon} text={st.text} />
              </View>
              <Text style={toolStyles.sub}>
                {r.place} · {r.urgency} · {r.by === 'me' ? 'You' : nameOf(r.by)} · {r.date}
              </Text>
              {!!r.note && <Text style={styles.note}>{r.note}</Text>}
              <View style={styles.actions}>
                {r.status !== 'fixed' ? (
                  <SmallButton title="Mark as fixed" onPress={() => setRequestStatus(r.id, 'fixed')} />
                ) : (
                  <SmallButton title="Reopen" onPress={() => setRequestStatus(r.id, 'open')} />
                )}
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  counts: { flexDirection: 'row', justifyContent: 'space-around' },
  count: { alignItems: 'center' },
  num: { fontSize: 32, fontWeight: '700', color: COLORS.deepBurgundy },
  cap: { fontSize: 14, color: COLORS.muted },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  note: { marginTop: 8, fontSize: 14, color: COLORS.charcoal },
  actions: { marginTop: 12, flexDirection: 'row' },
});
