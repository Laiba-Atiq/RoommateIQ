import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import TextField from '../../../components/TextField';
import AuthButton from '../../../components/AuthButton';
import TextLink from '../../../components/TextLink';
import PersonPhoto from '../../../components/PersonPhoto';
import { confirmDiscard } from '../../../utils/notify';
import { ME, MEMBERS, balances, formatPKR, joinHousehold, leaveHousehold, useHousehold } from '../../../services/household';

// The unlocked Household: housemates on top, then Expenses, Chores and Maintenance,
// each card with a live one-line summary (recognition over recall).
// Also the invite-code box that unlocks it (no dead end when you are not in a room yet).
export const TOOL_CARDS = [
  { key: 'Expenses', icon: require('../../../../assets/images/household/expenses.png'), text: 'Split bills and see who owes whom' },
  { key: 'Chores', icon: require('../../../../assets/images/household/chores.png'), text: 'A fair weekly rota with reminders' },
  { key: 'Maintenance', icon: require('../../../../assets/images/household/maintenance.png'), text: 'Log problems and track them' },
];
const DEMO_CODE = 'HOME24';

export function InviteCode() {
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);
  const ok = code.trim().toUpperCase() === DEMO_CODE;
  const join = () => {
    setTried(true);
    if (ok) {
      joinHousehold();
      setCode('');
      setTried(false);
    }
  };
  return (
    <View style={styles.join}>
      <Text style={styles.joinTitle} accessibilityRole="header">Already moved in? Join with a code</Text>
      <TextField
        label="Invite code"
        icon="key-outline"
        placeholder="e.g. HOME24"
        helper={`Ask a housemate for the code. For this demo, type ${DEMO_CODE}.`}
        autoCapitalize="characters"
        value={code}
        onChangeText={setCode}
        error={tried && !ok ? 'That code is not right. Check it with your housemate and try again.' : ''}
      />
      <AuthButton title="Join household" icon="login" variant="primary" onPress={join} />
    </View>
  );
}

export default function HouseholdTools({ navigation }) {
  const house = useHousehold();
  const net = Object.values(balances(house.expenses)).reduce((a, b) => a + b, 0);
  const done = house.chores.filter((c) => c.done).length;
  const myNext = house.chores.find((c) => c.assignee === ME && !c.done);
  const open = house.requests.filter((r) => r.status !== 'Resolved').length;
  const summary = {
    Expenses: Math.abs(net) < 1 ? 'All settled' : net > 0 ? `You are owed ${formatPKR(net)}` : `You owe ${formatPKR(-net)}`,
    Chores: myNext ? `Your turn: ${myNext.title} (${myNext.day})` : `${done} of ${house.chores.length} done this week`,
    Maintenance: open ? `${open} open ${open === 1 ? 'request' : 'requests'}` : 'Nothing to fix',
  };
  return (
    <View>
      <Text style={styles.label}>Your household · {MEMBERS.length} people</Text>
      <View style={styles.members}>
        {MEMBERS.map((m) => (
          <View key={m.id} style={styles.member} accessible accessibilityLabel={m.name}>
            <View style={styles.avatar}>
              <Text style={styles.initials}>{m.name === 'You' ? 'ME' : m.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
              {m.name !== 'You' && <PersonPhoto name={m.name} />}
            </View>
            <Text style={styles.memberName} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.label}>Household tools</Text>
      <View style={styles.list}>
        {TOOL_CARDS.map((t) => (
          <Pressable
            key={t.key}
            onPress={() => navigation.navigate(t.key)}
            accessibilityRole="button"
            accessibilityLabel={`${t.key}. ${summary[t.key]}. Open`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.tile}>
              <Image source={t.icon} style={styles.icon} contentFit="contain" />
            </View>
            <View style={styles.text}>
              <Text style={styles.title}>{t.key}</Text>
              <Text style={styles.sub}>{summary[t.key]}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
          </Pressable>
        ))}
      </View>

      {house.joined && (
        <View style={styles.leave}>
          <TextLink
            title="Leave household"
            onPress={() =>
              confirmDiscard({
                title: 'Leave this household?',
                message: 'The tools lock again until you join with a code. Your housemates keep their records.',
                confirmText: 'Leave',
                cancelText: 'Stay',
                onConfirm: leaveHousehold,
              })
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: COLORS.deepBurgundy, marginTop: 20, marginBottom: 10 },
  members: { flexDirection: 'row', gap: 16 },
  member: { alignItems: 'center', width: 64 },
  avatar: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  memberName: { marginTop: 6, fontSize: 13, color: COLORS.charcoal },
  list: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  pressed: { backgroundColor: COLORS.burgundyTint },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  icon: { width: 34, height: 34 },
  text: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  join: { marginTop: 28, gap: 14 },
  joinTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  leave: { alignItems: 'center', marginTop: 24 },
});
