import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import TextField from '../../components/TextField';
import OptionChips from '../../components/OptionChips';
import AuthButton from '../../components/AuthButton';
import { confirmDiscard } from '../../utils/notify';
import { DAYS, ME, MEMBERS, addChore, nameOf, rotateChores, toggleChore, useHousehold } from '../../services/household';
import { AddButton, Card, Pill, SummaryCard, ToolScreen, toolStyles } from './components/HouseholdParts';

// Chores: a fair weekly rota. Everyone sees who does what and on which day.
//
// HCI notes
//  - A progress bar + "3 of 4 done" shows the week's state at a glance (visibility).
//  - The tick box is a 44 pt target with a spoken state; done chores get a tick icon
//    AND strike-through text, not colour alone.
//  - You can only tick your own chores (error prevention); "Rotate" asks first.
const NAMES = MEMBERS.map((m) => m.name);

export default function ChoresScreen({ navigation }) {
  const { chores } = useHousehold();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('You');
  const [day, setDay] = useState('Mon');
  const [tried, setTried] = useState(false);

  const done = chores.filter((c) => c.done).length;
  const pct = chores.length ? Math.round((100 * done) / chores.length) : 0;
  const order = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  const sorted = [...chores].sort((a, b) => order[a.day] - order[b.day]);
  const titleErr = tried && title.trim().length < 2 ? 'Name the chore, e.g. Wash the dishes' : '';

  const save = () => {
    setTried(true);
    if (title.trim().length < 2) return;
    addChore({ title: title.trim(), assignee: MEMBERS.find((m) => m.name === assignee)?.id ?? ME, day });
    setTitle('');
    setTried(false);
    setOpen(false);
  };

  return (
    <ToolScreen navigation={navigation} title="Chores">
      <ScrollView contentContainerStyle={toolStyles.content} keyboardShouldPersistTaps="handled">
        <SummaryCard>
          <Text style={styles.label}>This week</Text>
          <Text style={styles.big}>{done} of {chores.length} done</Text>
          <View style={styles.bar} accessible accessibilityLabel={`${pct} percent done`}>
            <View style={[styles.fill, { width: `${pct}%` }]} />
          </View>
        </SummaryCard>

        {sorted.map((c) => {
          const mine = c.assignee === ME;
          return (
            <Card key={c.id} style={styles.row}>
              <Pressable
                onPress={() => mine && toggleChore(c.id)}
                disabled={!mine}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: c.done, disabled: !mine }}
                accessibilityLabel={`${c.title}, ${nameOf(c.assignee)}, ${c.day}. ${c.done ? 'Done' : 'Not done'}${mine ? '' : '. Only the person assigned can tick this'}`}
                style={[styles.box, c.done && styles.boxOn, !mine && styles.boxLocked]}
              >
                {c.done && <Ionicons name="checkmark" size={22} color={COLORS.white} />}
                {!c.done && !mine && <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />}
              </Pressable>
              <View style={styles.flex}>
                <Text style={[toolStyles.rowTitle, c.done && styles.struck]}>{c.title}</Text>
                <Text style={toolStyles.sub}>{nameOf(c.assignee)}</Text>
              </View>
              <Pill icon="calendar-outline" text={c.day} />
            </Card>
          );
        })}

        <AddButton label="Add a chore" open={open} onPress={() => setOpen(!open)} />
        {open && (
          <Card style={toolStyles.form}>
            <TextField label="Chore" icon="sparkles-outline" placeholder="e.g. Wash the dishes" value={title} onChangeText={setTitle} error={titleErr} />
            <OptionChips label="Who does it?" options={NAMES} value={assignee} onChange={setAssignee} />
            <OptionChips label="Which day?" options={DAYS} value={day} onChange={setDay} />
            <AuthButton title="Save chore" icon="check" variant="primary" onPress={save} />
          </Card>
        )}

        <AuthButton
          title="Rotate to the next person"
          icon="rotate-right"
          variant="outline"
          onPress={() =>
            confirmDiscard({
              title: 'Rotate the chores?',
              message: 'Everyone moves to the next chore and this week\'s ticks are cleared.',
              confirmText: 'Rotate',
              tone: 'neutral',
              icon: 'rotate-right',
              cancelText: 'Keep as is',
              onConfirm: rotateChores,
            })
          }
        />
      </ScrollView>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { fontSize: 15, color: COLORS.muted },
  big: { marginTop: 4, fontSize: 30, fontWeight: '700', color: COLORS.deepBurgundy },
  bar: { marginTop: 12, height: 10, borderRadius: 5, backgroundColor: COLORS.ashGrey, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: COLORS.deepBurgundy },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 44, height: 44, borderRadius: 14, borderWidth: 2, borderColor: COLORS.deepBurgundy, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white },
  boxOn: { backgroundColor: COLORS.deepBurgundy },
  boxLocked: { borderColor: COLORS.ashGrey, backgroundColor: COLORS.offWhite },
  struck: { textDecorationLine: 'line-through', color: COLORS.muted },
});
